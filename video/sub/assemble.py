#!/usr/bin/env python3
"""
Cut thirteen segments to thirteen narration takes and join them.

START holds, per segment, the second at which the moment worth showing is framed
— a transcript arriving, a report appearing, a code panel settled. The clip then
runs exactly as long as its narration plus a short tail, so a sentence never ends
on a hard cut.

Hard ceiling for this cut is 2:00; the script was written to land near 1:55.
"""
import subprocess, os, sys

W, H, FPS = 1920, 1080, 30
TAIL = 0.4
START = {1: 1.5, 2: 3.5, 3: 6.5, 4: 27.5, 5: 15.5, 6: 8.0, 7: 3.5,
         8: 17.0, 9: 1.5, 10: 2.0, 11: 2.0, 12: 2.0, 13: 3.5}

def dur(p):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration",
                                 "-of","csv=p=0",p], capture_output=True, text=True).stdout.strip())

def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: sys.exit(f"ffmpeg failed:\n{' '.join(cmd)}\n{r.stderr[-1200:]}")

os.makedirs("cuts", exist_ok=True)
parts, total = [], 0.0
for n in range(1, 14):
    vo, seg = f"vo/take{n}.wav", f"segments/seg{n}.webm"
    d = dur(vo) + TAIL
    ss = START[n]
    have = dur(seg) - ss
    vf = f"scale={W}:{H}:flags=lanczos,fps={FPS},format=yuv420p"
    if have < d:
        # hold the last frame rather than letting the clip run out under the voice
        vf = f"tpad=stop_mode=clone:stop_duration={d - have + 0.5}," + vf
    out = f"cuts/part{n}.mp4"
    run(["ffmpeg","-y","-ss",str(ss),"-i",seg,"-i",vo,
         "-filter_complex", f"[0:v]{vf}[v];[1:a]apad=pad_dur={TAIL},aresample=48000[a]",
         "-map","[v]","-map","[a]","-t",f"{d:.3f}",
         "-c:v","libx264","-preset","medium","-crf","19",
         "-c:a","aac","-b:a","192k","-ar","48000","-ac","2","-movflags","+faststart", out])
    parts.append(out); total += d
    print(f"  part{n:>2}  {d:5.2f}s  from {ss:>4}s{'  (held)' if have < d else ''}")

with open("cuts/list.txt","w") as f:
    for p in parts: f.write(f"file '{os.path.basename(p)}'\n")

run(["ffmpeg","-y","-f","concat","-safe","0","-i","cuts/list.txt",
     "-c:v","copy","-c:a","aac","-b:a","192k","cuts/joined.mp4"])
run(["ffmpeg","-y","-i","cuts/joined.mp4",
     "-af","loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000",
     "-c:v","copy","-c:a","aac","-b:a","192k","-ar","48000","-ac","2",
     "-movflags","+faststart","naksha-submission.mp4"])

d = dur("naksha-submission.mp4")
mm, ss = divmod(d, 60)
print(f"\n  naksha-submission.mp4  {int(mm)}:{ss:05.2f}  ({d:.1f}s)  "
      f"{os.path.getsize('naksha-submission.mp4')/1e6:.1f} MB")
print(f"  {'UNDER' if d < 120 else 'OVER'} the two-minute limit "
      f"({120 - d:+.1f}s)")
