; z80js built-in game: Snake, a homebrew ROM set for the Namco Pac-Man board.
;
; Insert a coin, press Start. Steer with the joystick; eat the cherries to grow
; and score (10 points each). The snake speeds up every 5 cherries. Running
; into the maze wall or yourself ends the game. 1 coin, 1 play.
;
; It's written for the real board: a 3.072 MHz Z80, the 28x36 tile screen on a
; vertical monitor (the score rows at the top and the credit rows at the
; bottom are laid out apart from the playfield in video RAM), colour codes per
; tile, and the 3-voice waveform sound generator. There's only 1K of work RAM,
; so the playfield's video RAM is the snake's occupancy map: a cell holding a
; body or head tile is taken. Sound effects step their envelopes in the
; vertical blank interrupt.
;
; Build: node tools/build-snake.mjs (needs z80asm: brew install z80asm). It
; draws the tiles, the colour PROMs, the waveforms and the attract and board
; screens, assembles this file, and writes the set's chips into
; src/snake/snake.zip.

IN0:      equ $5000                 ; read: joystick, coin (active low); write: interrupt enable
IN1:      equ $5040                 ; read: start buttons (active low)
SOUNDON:  equ $5001
WATCHDOG: equ $50C0
WSG:      equ $5040                 ; sound registers 5040-505F (low nibbles)
VRAM:     equ $4000
CRAM:     equ $4400

COLS:     equ 26
ROWS:     equ 29
MAXLEN:   equ 120                   ; the ring holds 128

T_BLANK:  equ $00
T_BODY:   equ $02
T_HEAD:   equ $03
T_FRUIT:  equ $04

K_BODY:   equ $02                   ; colour codes
K_HEAD:   equ $03
K_FRUIT:  equ $04
K_WHITE:  equ $05
K_YELLOW: equ $06
K_RED:    equ $07
K_CYAN:   equ $08
K_ORANGE: equ $0A

GO_UP:    equ 0                     ; a direction xor 1 is its opposite
GO_DOWN:  equ 1                     ; (not D_...: z80asm reads D_ as register D)
GO_LEFT:  equ 2
GO_RIGHT: equ 3

ST_ATTRACT: equ 0
ST_READY:   equ 1
ST_PLAY:    equ 2
ST_OVER:    equ 3

; RAM: 4C00-4FEF
frame:    equ $4C00
vblank:   equ $4C01
pad:      equ $4C02                 ; joystick: 1 up, 2 left, 4 right, 8 down (pressed = 1)
coinOld:  equ $4C03
startOld: equ $4C04
gstate:   equ $4C05
credits:  equ $4C06
rng:      equ $4C07                 ; 2 bytes
dir:      equ $4C09
nextDir:  equ $4C0A
timer:    equ $4C0B
speed:    equ $4C0C
grow:     equ $4C0D
headI:    equ $4C0E
tailI:    equ $4C0F
len:      equ $4C10
hx:       equ $4C11
hy:       equ $4C12
nx:       equ $4C13
ny:       equ $4C14
fx:       equ $4C15
fy:       equ $4C16
eaten:    equ $4C17
score:    equ $4C18                 ; 3 decimal digits of cherries, ones first (shown x10)
high:     equ $4C1B
stateT:   equ $4C1E                 ; frames in this state, 2 bytes
textCol:  equ $4C20
sfx:      equ $4C30                 ; 3 voices x 6: frames, freq (2), step (2), volume
bodyX:    equ $4D00                 ; the snake, a ring of cells from tail to head
bodyY:    equ $4D80

        di
        ld sp, $4FF0
        im 1
        jp start

        ds $0038 - $, $FF           ; the vertical blank interrupt, at 0038
        jp irq

start:
        xor a
        ld (IN0), a                 ; interrupts off while setting up
        ld hl, $4000                ; clear video RAM and colours...
        ld de, $4001
        ld bc, $07FF
        ld (hl), 0
        ldir
        ld hl, $4C00                ; ...and work RAM (not in one go: 4800-4BFF isn't connected)
        ld de, $4C01
        ld bc, $03EF
        ld (hl), 0
        ldir
        ld hl, $5040                ; sound registers off
        ld b, 32
clrSnd: ld (hl), 0
        inc hl
        djnz clrSnd
        ld hl, $5060                ; sprites off (the sprite codes are cleared, so blank)
        ld b, 16
clrSpr: ld (hl), 0
        inc hl
        djnz clrSpr
        ld a, 1
        ld (SOUNDON), a
        ld a, $A5
        ld (rng), a
        ld a, $3C
        ld (rng + 1), a
        call showAttract
        ld a, 1
        ld (IN0), a                 ; the vertical blank interrupt on
        ei

main:
        call waitFrame
        call readInputs
        call random
        ld hl, (stateT)
        inc hl
        ld (stateT), hl
        ld a, (gstate)
        cp ST_ATTRACT
        jr nz, main1
        call attractTick
        jr main
main1:  cp ST_READY
        jr nz, main2
        call readyTick
        jr main
main2:  cp ST_PLAY
        jr nz, main3
        call playTick
        jr main
main3:  call overTick
        jr main

; ---------------------------------------------------------------- states

showAttract:
        ld hl, attractScreen
        call copyScreen
        call drawScores
        call drawCredits
        xor a
        ld (gstate), a
        jp resetStateT

attractTick:
        ; With a credit: PUSH START BUTTON and 1 PLAYER ONLY; without: INSERT COIN, blinking.
        ld a, (credits)
        or a
        jr z, attract1
        ld hl, txtPushStart
        ld bc, 5 * 256 + 24         ; x 5, y 24
        ld a, K_ORANGE
        call printAt
        ld hl, txtOnePlayer
        ld bc, 7 * 256 + 27
        ld a, K_CYAN
        call printAt
        jr attract3
attract1:
        ld hl, txtInsertCoin
        ld a, (frame)
        and $20
        jr z, attract2
        ld hl, txtBlank17
attract2:
        ld bc, 5 * 256 + 24
        ld a, K_WHITE
        call printAt
        ld hl, txtBlank17
        ld bc, 5 * 256 + 27
        ld a, K_WHITE
        call printAt
attract3:
        ld a, (startPressed)
        or a
        ret z
        ld a, (credits)
        or a
        ret z
        dec a
        ld (credits), a
        call drawCredits
        jp newGame

readyTick:
        ld a, (stateT)              ; READY! for 2 seconds, then go
        cp 120
        ret c
        ld hl, txtBlank6
        ld bc, 11 * 256 + 20
        ld a, K_YELLOW
        call printAt
        ld a, ST_PLAY
        ld (gstate), a
        ret

overTick:
        ld a, (stateT)              ; GAME OVER for 3 seconds, then the attract screen
        cp 180
        ret c
        jp showAttract

playTick:
        ; A new direction from the joystick, unless it would turn straight back.
        ld a, (pad)
        ld b, GO_UP
        bit 0, a
        jr nz, try
        ld b, GO_DOWN
        bit 3, a
        jr nz, try
        ld b, GO_LEFT
        bit 1, a
        jr nz, try
        ld b, GO_RIGHT
        bit 2, a
        jr z, move
try:    ld a, (dir)
        xor 1
        cp b
        jr z, move
        ld a, b
        ld (nextDir), a
move:   ld hl, timer
        dec (hl)
        ret nz
        ld a, (speed)
        ld (hl), a
        ; fall through

; Move the snake one cell.
step:
        ld a, (nextDir)
        ld (dir), a
        ld a, (hx)
        ld b, a
        ld a, (hy)
        ld c, a
        ld a, (dir)
        cp GO_UP
        jr nz, step1
        dec c
step1:  cp GO_DOWN
        jr nz, step2
        inc c
step2:  cp GO_LEFT
        jr nz, step3
        dec b
step3:  cp GO_RIGHT
        jr nz, step4
        inc b
step4:  ; Off the board? (-1 is FF, so one unsigned compare covers both edges)
        ld a, b
        cp COLS
        jp nc, gameOver
        ld a, c
        cp ROWS
        jp nc, gameOver
        ld a, b
        ld (nx), a
        ld a, c
        ld (ny), a

        ; The tail moves on first, unless growing, so the head may take its cell.
        ld a, (grow)
        or a
        jr z, stepTail
        dec a
        ld (grow), a
        ld hl, len
        inc (hl)
        jr stepCheck
stepTail:
        ld a, (tailI)
        ld l, a
        ld h, bodyX >> 8
        ld b, (hl)
        ld a, l
        add a, $80
        ld l, a
        ld c, (hl)                  ; bodyY is 80 bytes on
        call cellAddr
        ld (hl), T_BLANK
        ld a, (tailI)
        inc a
        and $7F
        ld (tailI), a

stepCheck:
        ld a, (nx)
        ld b, a
        ld a, (ny)
        ld c, a
        call cellAddr
        ld a, (hl)
        cp T_BODY
        jp z, gameOver
        cp T_HEAD
        jp z, gameOver
        push af                     ; (the cherry?)
        ld a, (hx)                  ; the old head becomes body
        ld b, a
        ld a, (hy)
        ld c, a
        call cellAddr
        ld (hl), T_BODY
        ld a, (nx)                  ; the new head
        ld (hx), a
        ld b, a
        ld a, (ny)
        ld (hy), a
        ld c, a
        call cellAddr
        ld (hl), T_HEAD
        ld de, $0400
        add hl, de
        ld (hl), K_HEAD
        ld a, (headI)               ; the old head's colour: body
        ld l, a
        ld h, bodyX >> 8
        ld b, (hl)
        ld a, l
        add a, $80
        ld l, a
        ld c, (hl)
        call cellAddr
        ld de, $0400
        add hl, de
        ld (hl), K_BODY
        ld a, (headI)               ; into the ring
        inc a
        and $7F
        ld (headI), a
        ld l, a
        ld h, bodyX >> 8
        ld a, (hx)
        ld (hl), a
        ld a, l
        add a, $80
        ld l, a
        ld a, (hy)
        ld (hl), a
        pop af
        cp T_FRUIT
        ret nz
        ; fall through

eat:
        ld a, (len)
        cp MAXLEN
        jr nc, eat1
        ld a, 3
        ld (grow), a
eat1:   call addScore
        call drawScores
        ld hl, eaten                ; faster every 5 cherries, down to 3 frames a step
        inc (hl)
        ld a, (hl)
        cp 5
        jr c, eat2
        ld (hl), 0
        ld a, (speed)
        cp 4
        jr c, eat2
        dec a
        ld (speed), a
eat2:   call placeFood
        ld hl, sfxEat
        jp playSfx

gameOver:
        ld a, ST_OVER
        ld (gstate), a
        call resetStateT
        ld hl, score + 2            ; a new high score?
        ld de, high + 2
        ld b, 3
over1:  ld a, (de)
        cp (hl)
        jr c, over2                 ; high < score
        jr nz, over4                ; high > score
        dec hl
        dec de
        djnz over1
        jr over4
over2:  ld hl, score
        ld de, high
        ld bc, 3
        ldir
        call drawScores
over4:  ld hl, txtGameOver
        ld bc, 9 * 256 + 20
        ld a, K_RED
        call printAt
        ld hl, sfxCrash
        jp playSfx

newGame:
        ld hl, boardScreen
        call copyScreen
        call drawCredits
        ; A snake of 3 in the middle, heading right: ring slots 2-4, x 11-13, y 14.
        ld a, 2
        ld (tailI), a
        ld a, 4
        ld (headI), a
        ld a, 3
        ld (len), a
        ld e, 2
newSeg: ld a, e
        add a, 9
        ld b, a
        ld c, 14
        ld h, bodyX >> 8
        ld l, e
        ld (hl), b
        ld a, l
        add a, $80
        ld l, a
        ld (hl), c
        call cellAddr
        ld a, e
        cp 4
        ld a, T_BODY
        ld d, K_BODY
        jr nz, newSeg1
        ld a, T_HEAD
        ld d, K_HEAD
newSeg1:
        ld (hl), a
        push de
        ld de, $0400
        add hl, de
        pop de
        ld (hl), d
        inc e
        ld a, e
        cp 5
        jr nz, newSeg
        ld a, 13
        ld (hx), a
        ld a, 14
        ld (hy), a
        ld a, GO_RIGHT
        ld (dir), a
        ld (nextDir), a
        xor a
        ld (grow), a
        ld (eaten), a
        ld (score), a
        ld (score + 1), a
        ld (score + 2), a
        ld a, 7
        ld (speed), a
        ld (timer), a
        call placeFood
        call drawScores
        ld hl, txtReady
        ld bc, 11 * 256 + 20
        ld a, K_YELLOW
        call printAt
        ld a, ST_READY
        ld (gstate), a
        call resetStateT
        ld hl, sfxStart
        jp playSfx

; A free cell for the cherry.
placeFood:
        call random
        ld a, (rng)
        and $1F
        cp COLS
        jr nc, placeFood
        ld b, a
        ld a, (rng + 1)
        and $1F
        cp ROWS
        jr nc, placeFood
        ld c, a
        call cellAddr
        ld a, (hl)
        or a
        jr nz, placeFood
        ld (hl), T_FRUIT
        ld de, $0400
        add hl, de
        ld (hl), K_FRUIT
        ld a, b
        ld (fx), a
        ld a, c
        ld (fy), a
        ret

addScore:
        ld hl, score
        ld b, 3
add1:   inc (hl)
        ld a, (hl)
        cp 10
        ret c
        ld (hl), 0
        inc hl
        djnz add1
        ld a, 9                     ; 9990 stays
        ld (score), a
        ld (score + 1), a
        ld (score + 2), a
        ret

resetStateT:
        ld hl, 0
        ld (stateT), hl
        ret

; ---------------------------------------------------------------- inputs

startPressed: equ $4C21
coinPressed:  equ $4C22

readInputs:
        ld a, (IN0)
        cpl
        ld b, a
        and $0F
        ld (pad), a
        ld a, b                     ; a coin: a new press of bit 5
        and $20
        ld c, a
        ld a, (coinOld)
        cpl
        and c
        ld (coinPressed), a
        ld a, c
        ld (coinOld), a
        ld a, (IN1)                 ; Start 1: a new press of bit 5
        cpl
        and $20
        ld c, a
        ld a, (startOld)
        cpl
        and c
        ld (startPressed), a
        ld a, c
        ld (startOld), a
        ld a, (coinPressed)
        or a
        ret z
        ld a, (credits)             ; up to 9 credits
        cp 9
        jr nc, coin1
        inc a
        ld (credits), a
coin1:  call drawCredits
        ld hl, sfxCoin
        jp playSfx

; ---------------------------------------------------------------- the screen

; The scores: under 1UP (ending at column 6) and HIGH SCORE (ending at 16), x10.
drawScores:
        ld hl, score
        ld bc, 3 * 256 + 1
        call drawScore
        ld hl, high
        ld bc, 13 * 256 + 1
        ; fall through

; Draw a score (HL = 3 digits, ones first) as 4 characters at B, C: leading zeros blank, then a 0.
drawScore:
        push bc
        ld de, rowBuf + 3
        ld a, $30                   ; the last digit: always 0
        ld (de), a
        dec de
        ld a, (hl)                  ; ones
        add a, $30
        ld (de), a
        dec de
        inc hl
        ld a, (hl)                  ; tens
        inc hl
        ld c, (hl)                  ; hundreds
        ld b, a
        or c
        ld a, $20
        jr z, drawScore1
        ld a, b
        add a, $30
drawScore1:
        ld (de), a
        dec de
        ld a, c
        or a
        ld a, $20
        jr z, drawScore2
        ld a, c
        add a, $30
drawScore2:
        ld (de), a
        ld a, $FF
        ld (rowBuf + 4), a
        pop bc
        ld hl, rowBuf
        ld a, K_WHITE
        jp printAt

rowBuf:   equ $4C24                 ; 5 bytes

drawCredits:
        ld a, (credits)
        add a, $30
        ld (rowBuf), a
        ld a, $FF
        ld (rowBuf + 1), a
        ld hl, rowBuf
        ld bc, 9 * 256 + 35
        ld a, K_WHITE
        jp printAt

; Print text (HL, ending FF) at column B, row C in colour A.
printAt:
        ld (textCol), a
print1: ld a, (hl)
        cp $FF
        ret z
        push hl
        call tileAddr
        ld (hl), a
        ld de, $0400
        add hl, de
        ld a, (textCol)
        ld (hl), a
        pop hl
        inc hl
        inc b
        jr print1

; HL = the video RAM address of cell B, C of the board (x 1-26, y 4-32 on the screen).
cellAddr:
        push bc
        inc b
        ld a, c
        add a, 4
        ld c, a
        call tileAddr
        pop bc
        ret

; HL = the video RAM address of screen column B (0-27), row C (0-35). (Keeps A, BC, DE.)
tileAddr:
        push af
        push de
        ld a, c
        cp 2
        jr nc, tile2
        ; The top two rows: 43C0 + y*32 + 29 - x.
        ld de, $43C0 + 29
        jr tile3
tile2:  cp 34
        jr c, tile4
        ; The bottom two rows: 4000 + (y-34)*32 + 29 - x.
        sub 34
        ld de, $4000 + 29
tile3:  ld l, a
        ld h, 0
        add hl, hl
        add hl, hl
        add hl, hl
        add hl, hl
        add hl, hl
        add hl, de
        ld a, l
        sub b
        ld l, a
        ld a, h
        sbc a, 0
        ld h, a
        pop de
        pop af
        ret
        ; The playfield: 4040 + (27-x)*32 + (y-2), column by column.
tile4:  ld a, 27
        sub b
        ld l, a
        ld h, 0
        add hl, hl
        add hl, hl
        add hl, hl
        add hl, hl
        add hl, hl
        ld a, c
        sub 2
        ld e, a
        ld d, $40
        add hl, de
        ld de, $40
        add hl, de
        pop de
        pop af
        ret

; Copy a whole screen (HL: 1K of tiles, then 1K of colours) into video RAM.
copyScreen:
        ld de, VRAM
        ld bc, $0800
        ldir
        ret

waitFrame:
        xor a
        ld (vblank), a
wait1:  halt
        ld a, (vblank)
        or a
        jr z, wait1
        ret

; A 16-bit linear feedback shift register.
random:
        ld a, (rng)
        ld c, a
        ld a, (rng + 1)
        ld b, 8
rand1:  sla c
        rla
        jr nc, rand2
        ld d, a
        ld a, c
        xor $39
        ld c, a
        ld a, d
rand2:  djnz rand1
        ld (rng + 1), a
        ld a, c
        ld (rng), a
        ret

; ---------------------------------------------------------------- sound

; Start an effect (HL: voice, frames, frequency, step, volume, waveform).
playSfx:
        ld a, (hl)                  ; the voice
        inc hl
        ld e, a
        add a, a
        add a, e
        add a, a                    ; 6 bytes a voice
        ld e, a
        ld d, 0
        push hl
        ld hl, sfx
        add hl, de
        ex de, hl
        pop hl
        ld bc, 5
        ldir                        ; frames, frequency, step
        inc hl                      ; (past the volume byte)
        ld a, (hl)                  ; the waveform
        ld (de), a
        ret

; The envelopes, a frame at a time: each voice's frequency slides by its step and its volume fades.
sound:
        ld ix, sfx
        ld iy, voiceRegs
        ld b, 3
snd1:   push bc
        ld a, (ix + 0)
        or a
        jr z, snd3
        dec (ix + 0)
        jr z, snd2
        ld l, (ix + 1)              ; frequency += step
        ld h, (ix + 2)
        ld e, (ix + 3)
        ld d, (ix + 4)
        add hl, de
        ld (ix + 1), l
        ld (ix + 2), h
        ld e, (iy + 0)              ; the voice's frequency registers (bits 4-19), low nibble first
        ld d, $50
        ld a, l
        and $0F
        ld (de), a
        inc de
        ld a, l
        rrca
        rrca
        rrca
        rrca
        and $0F
        ld (de), a
        inc de
        ld a, h
        and $0F
        ld (de), a
        inc de
        ld a, h
        rrca
        rrca
        rrca
        rrca
        and $0F
        ld (de), a
        ld e, (iy + 1)              ; the waveform
        ld a, (ix + 5)
        ld (de), a
        ld e, (iy + 2)              ; the volume fades with the frames left
        ld a, (ix + 0)
        cp 15
        jr c, snd1b
        ld a, 15
snd1b:  ld (de), a
        jr snd3
snd2:   ld e, (iy + 2)              ; done: silent
        ld d, $50
        xor a
        ld (de), a
snd3:   ld de, 6
        add ix, de
        ld de, 3
        add iy, de
        pop bc
        djnz snd1
        ret

; Each voice's registers (low bytes in 50xx): frequency bits 4-19, waveform, volume.
voiceRegs:
        db $51, $45, $55            ; voice 0 (its lowest nibble, 50, stays 0)
        db $56, $4A, $5A            ; voice 1
        db $5B, $4F, $5F            ; voice 2

; Effects: voice, frames, frequency, step, volume (unused), waveform.
sfxEat:   db 0, 10
          dw $0150, $0030
          db 0, 0
sfxCrash: db 2, 45
          dw $0100, $FFFD
          db 0, 4
sfxCoin:  db 1, 12
          dw $0200, $0020
          db 0, 1
sfxStart: db 1, 40
          dw $0165, $0008
          db 0, 2

; ---------------------------------------------------------------- the interrupt

irq:
        push af
        push bc
        push de
        push hl
        push ix
        push iy
        ld (WATCHDOG), a
        call sound
        ld hl, frame
        inc (hl)
        ld a, 1
        ld (vblank), a
        pop iy
        pop ix
        pop hl
        pop de
        pop bc
        pop af
        ei
        reti

; ---------------------------------------------------------------- data

txtInsertCoin: db "   INSERT  COIN  ", $FF
txtBlank17:    db "                 ", $FF
txtPushStart:  db "PUSH START BUTTON", $FF
txtOnePlayer:  db "1 PLAYER ONLY", $FF
txtReady:      db "READY!", $FF
txtBlank6:     db "      ", $FF
txtGameOver:   db "GAME  OVER", $FF

attractScreen: incbin "attract.vram"
boardScreen:   incbin "board.vram"
