#!/usr/bin/env python3
"""
Cut the nine recorded segments to the nine narration takes and join them.

Each segment was recorded longer than its narration so that the moment worth
showing — a result arriving, a report appearing — could be found afterwards
rather than guessed at while recording. START holds, per segment, the second at
which that moment is framed. The clip then runs for exactly as long as the
narration, plus a short tail so a sentence never ends on a hard cut.
"""
import subprocess, os, sys

W, H, FPS = 1920, 1080, 30
TAIL = 0.5          # breath after each sentence
START = {1: 1.5, 2: 8.5, 3: 5.2, 4: 10.2, 5: 8.5, 6: 8.0, 7: 2.5, 8: 4.0, 9: 14.5}

def dur(p):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration",
                                 "-of","csv=p=0",p], capture_output=True, text=True).stdout.strip())

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: sys.exit(f"ffmpeg failed:\n{' '.join(cmd)}\n{r.stderr[-1500:]}")

os.makedirs("cuts", exist_ok=True)
parts = []
for n in range(1, 10):
    vo, seg = f"vo/take{n}.wav", f"segments/seg{n}.webm"
    d = dur(vo) + TAIL
    ss = START[n]
    have = dur(seg) - ss
    out = f"cuts/part{n}.mp4"
    # If the window runs past the end of the recording, hold the final frame
    # rather than letting the clip end early and desync the narration.
    vf = (f"scale={W}:{H}:flags=lanczos,fps={FPS},format=yuv420p")
    if have < d:
        vf = f"tpad=stop_mode=clone:stop_duration={d - have + 0.5}," + vf
    run(["ffmpeg","-y","-ss",str(ss),"-i",seg,"-i",vo,
         "-filter_complex",
         f"[0:v]{vf}[v];[1:a]apad=pad_dur={TAIL},aresample=48000[a]",
         "-map","[v]","-map","[a]","-t",f"{d:.3f}",
         "-c:v","libx264","-preset","medium","-crf","19",
         "-c:a","aac","-b:a","192k","-ar","48000","-ac","2",
         "-movflags","+faststart", out])
    parts.append(out)
    print(f"  part{n}  {d:5.2f}s  from {ss}s{'  (held last frame)' if have < d else ''}")

with open("cuts/list.txt","w") as f:
    for p in parts: f.write(f"file '{os.path.basename(p)}'\n")

# Concatenate, then one loudness pass over the whole thing so the level is
# consistent take to take rather than per clip.
run(["ffmpeg","-y","-f","concat","-safe","0","-i","cuts/list.txt",
     "-c:v","copy","-c:a","aac","-b:a","192k","cuts/joined.mp4"])
run(["ffmpeg","-y","-i","cuts/joined.mp4",
     "-af","loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000",
     "-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000","-ac","2",
     "-movflags","+faststart","naksha.mp4"])

d = dur("naksha.mp4")
size = os.path.getsize("naksha.mp4") / 1e6
print(f"\nnaksha.mp4  {d:.1f}s  {size:.1f} MB")
