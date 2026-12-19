import sys, numpy as np, pandas as pd, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt
from PIL import Image
R=sys.argv[1] if len(sys.argv) > 1 else "results/d3"; O="report/fig/"
import os; os.makedirs(O, exist_ok=True)
plt.rcParams.update({"font.family":"DejaVu Serif","font.serif":["Times New Roman","DejaVu Serif"],"font.size":8,"axes.titlesize":8,
 "axes.labelsize":8,"legend.fontsize":6.8,"xtick.labelsize":7,"ytick.labelsize":7,"axes.spines.top":False,"axes.spines.right":False})
CL=["Center","Donut","Edge-Loc","Edge-Ring","Loc","Random","Scratch","Near-full"]
B,O_,C,CN="Baseline (soft voting)","Noise-aware training (ours)","CBAM-CNN (Khatun et al. 2026, re-impl.)","CBAM-CNN + noise-aware training"
blue,orange,grey,red="#1f5fa8","#d9822b","#7f7f7f","#b03a2e"
m=pd.read_csv(f"{R}/table_main.csv")
fig,ax=plt.subplots(figsize=(3.45,2.5))
for name,lab,c,mk,ls in [(O_,"Noise-aware training (ours)",orange,"s","-"),(B,"Reproduced baseline [1]",blue,"o","-"),
                          (CN,"CBAM-CNN + noise-aware",red,"v","--"),(C,"CBAM-CNN [4] (re-impl.)",grey,"^","--")]:
    d=m[m.method==name]; ax.errorbar(100*d.noise,d.acc_mean,yerr=d.acc_std,marker=mk,ms=3.5,ls=ls,lw=1.2,capsize=2.5,color=c,label=lab)
ax.set_xlabel("Dies flipped in test wafers (%)"); ax.set_ylabel("Accuracy (%), mean ± std, 5 seeds")
ax.grid(alpha=.25,lw=.5); ax.legend(loc="lower left",frameon=False); fig.tight_layout(pad=.3); fig.savefig(O+"f1_noise.png",dpi=300)

p=pd.read_csv(f"{R}/table_perclass.csv")
fig,ax=plt.subplots(figsize=(3.45,2.3)); x=np.arange(8); w=.38
for k,(name,c,lab) in enumerate([(B,blue,"Baseline"),(O_,orange,"Ours")]):
    r=p[(p.noise==0.1)&(p.method==name)].iloc[0]
    ax.bar(x+(k-.5)*w,[r[f"{c_}_mean"] for c_ in CL],w,yerr=[r[f"{c_}_std"] for c_ in CL],color=c,label=lab,error_kw=dict(lw=.6,capsize=1.5))
ax.set_xticks(x); ax.set_xticklabels(CL,rotation=30,ha="right"); ax.set_ylabel("F1 at 10% test noise"); ax.set_ylim(0,1.18)
ax.legend(frameon=False,ncol=2,loc="upper center"); ax.grid(axis="y",alpha=.25,lw=.5); fig.tight_layout(pad=.3); fig.savefig(O+"f2_perclass.png",dpi=300)

s=pd.read_csv(f"{R}/table_sweep.csv")
fig,ax=plt.subplots(figsize=(3.45,2.4))
cols={(0.01,1):"#9ecae1",(0.03,1):orange,(0.03,2):"#6a51a3",(0.05,1):"#2E7D5B"}
for (f,cp),d in s.groupby(["train_flip","copies"]):
    ax.plot(100*d.noise,d.acc_mean,marker="o",ms=3,lw=1.2,color=cols[(f,cp)],label=f"train flip {int(f*100)}%, {cp} cop{'y' if cp==1 else 'ies'}")
bd=m[m.method==B]; ax.plot(100*bd.noise,bd.acc_mean,"k--",lw=1,label="Baseline (no noisy copy)")
ax.set_xlabel("Dies flipped in test wafers (%)"); ax.set_ylabel("Accuracy (%), mean of 3 seeds"); ax.grid(alpha=.25,lw=.5)
ax.legend(frameon=False,loc="lower left"); fig.tight_layout(pad=.3); fig.savefig(O+"f3_sweep.png",dpi=300)

cb=pd.read_csv(f"{R}/table_confusion_10_base.csv",index_col=0).values; co=pd.read_csv(f"{R}/table_confusion_10_ours.csv",index_col=0).values
d=co-cb; fig,ax=plt.subplots(figsize=(3.45,3.1)); lim=np.abs(d).max()
im=ax.imshow(d,cmap="RdBu",vmin=-lim,vmax=lim)
for i in range(8):
    for j in range(8):
        if d[i,j]!=0: ax.text(j,i,f"{d[i,j]:+d}",ha="center",va="center",fontsize=6.3,color="white" if abs(d[i,j])>.55*lim else "black")
ax.set_xticks(range(8)); ax.set_xticklabels(CL,rotation=40,ha="right"); ax.set_yticks(range(8)); ax.set_yticklabels(CL)
ax.set_xlabel("Predicted class"); ax.set_ylabel("True class"); ax.spines[:].set_visible(True)
cbar=fig.colorbar(im,ax=ax,fraction=.046,pad=.03); cbar.ax.tick_params(labelsize=6); cbar.set_label("Ours − baseline (wafers)",fontsize=7)
fig.savefig(O+"f4_confdiff.png",dpi=300,bbox_inches="tight",pad_inches=.03)

img=Image.open(f"{R}/fig_errors.png").convert("RGB")
boxes=[(30,135,490,570),(555,135,955,570),(1040,135,1455,570),(1495,185,1985,520),(60,620,465,1060),(530,620,975,1060),(1035,620,1460,1060),(1530,620,1950,1060)]
titles=["Edge-Loc: baseline Random,\nours Edge-Loc","Edge-Loc: baseline Loc,\nours Edge-Loc","Scratch: baseline Loc,\nours Scratch","Edge-Loc: baseline Random,\nours Edge-Loc",
        "Loc (clean): baseline Loc,\nours Edge-Loc","Center (clean): baseline Center,\nours Scratch","Edge-Loc (clean): baseline\nEdge-Loc, ours Loc","Donut (clean): baseline Donut,\nours Random"]
fig,axes=plt.subplots(2,4,figsize=(7.1,3.9))
for k,(ax,b,t) in enumerate(zip(axes.ravel(),boxes,titles)):
    ax.imshow(img.crop(b)); ax.axis("off"); ax.set_title(f"({chr(97+k)}) {t}",fontsize=7.5)
fig.tight_layout(pad=.4,h_pad=.8); fig.savefig(O+"f5_examples.png",dpi=300)
print("ok")
