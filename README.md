# Noise-Aware Training for Robust Wafer Map Defect Classification

CS877 Artificial Intelligence and Machine Learning, NUST SEECS. Semester project of **Moazzama Qadeer (581273)**.

This repository reproduces the weighted soft-voting ensemble of

> C.-Y. Lee, M. Pleva, D. Hládek, C.-W. Lee, and M.-H. Su, "Ensemble learning for wafer defect pattern classification in the semiconductor industry," *IEEE Access*, vol. 13, pp. 155714–155728, 2025, doi: 10.1109/ACCESS.2025.3604405.

and extends it with **noise-aware training**: each training wafer gets one extra copy with 3% of its dies flipped between pass and fail, which makes the ensemble more robust to die-level tester errors.

**Final results (release `d3-final`):** clean accuracy 91.09 ± 0.46% (baseline 90.94 ± 0.37%); at 10% die-flip noise 83.14 ± 0.58% against 80.43 ± 0.20% (+2.71 points, p = 0.001, 5/5 seeds).

## Contents

| Folder | What it holds |
|---|---|
| `notebooks/` | The four notebooks, in the order they were run (see below) |
| `results/reproduction/` | Raw outputs of the reproduction run (Deliverables 1–2) |
| `results/d3/` | Raw outputs of the final multi-seed run (Deliverable 3): every CSV and figure used in the report |
| `scripts/make_report_figures.py` | Redraws the five report figures from `results/d3/` |
| `report/` | The Results and Discussion PDF and the scripts that build it |

## Data

WM-811K (`LSWMD.pkl`, 2.1 GB, licence CC0) from Kaggle: <https://www.kaggle.com/datasets/qingyi/wm811k-wafer-map>. It is not stored here. The notebooks find it automatically under `/kaggle/input/` or as `LSWMD.pkl` in the working folder.

## How to run

**On Kaggle (as used for all results):** create a notebook, *File → Import Notebook*, add the dataset `qingyi/wm811k-wafer-map` as input, choose *GPU T4* (CPU also works), then *Save Version → Save & Run All*. Results are written to `results_d3/` and zipped as `results_d3.zip`.

**Locally:**

```bash
pip install -r requirements.txt
# put LSWMD.pkl in this folder, then:
jupyter nbconvert --to notebook --execute --ExecutePreprocessor.timeout=-1 notebooks/04_d3_multiseed_noise.ipynb
python scripts/make_report_figures.py results_d3          # or results/d3 for the released numbers
```

Set `QUICK_MODE = True` in Cell 1 of notebook 04 for a 3-minute test on a small subset.

## Which command produces which table and figure of the report

All of them come from **`notebooks/04_d3_multiseed_noise.ipynb`** (runtime 88 min on Kaggle, 4 CPU cores + T4). Seeds 42, 0, 1, 2, 3.

| Report item | Notebook cell | Raw file in `results/d3/` | Redrawn by |
|---|---|---|---|
| Table I (accuracy, macro F1 under noise) | Cells 5–6 | `table_main.csv`, `raw_all_methods.csv` | – |
| Table II (paired gain, success test) | Cell 5 | `table_gain.csv`, `raw_main.csv` | – |
| Table III (published results) | – | values quoted from the cited papers | – |
| Table IV (flip rate and copies) | Cell 7 | `table_sweep.csv`, `raw_sweep.csv` | – |
| Table V (per-class F1) | Cell 8 | `table_perclass.csv` | – |
| Table VI (computational cost) | Cells 3, 5, 6 | `table_cost.csv`, `table_cost_features.csv`, `raw_cost*.csv` | – |
| Table VII (unreported settings) | Cell 10 | `table_hidden_settings.csv` | – |
| Fig. 1 (accuracy vs. noise) | Cells 5–6 | `table_main.csv` | `scripts/make_report_figures.py` |
| Fig. 2 (sensitivity) | Cell 7 | `table_sweep.csv` | `scripts/make_report_figures.py` |
| Fig. 3 (per-class F1) | Cell 8 | `table_perclass.csv` | `scripts/make_report_figures.py` |
| Fig. 4 (confusion change) | Cell 8 | `table_confusion_10_*.csv` | `scripts/make_report_figures.py` |
| Fig. 5 (examples) | Cell 8 | `fig_errors.png` | `scripts/make_report_figures.py` |

p-values in Table II: two-sided paired t-test on `raw_main.csv` (per seed, ours vs. baseline at each noise level).

## Earlier notebooks

| Notebook | Deliverable | Main output |
|---|---|---|
| `01_deliverable1_baseline.ipynb` | D1 | Data loading and a raw-pixel decision tree baseline (71.2%) |
| `02_reproduction.ipynb` | D1–D2 | Full reproduction of [Lee et al. 2025]: 59 features, CNN, 5 classifiers, 5 ensembles, leakage check, first noise test, PCA, 9-class run (`results/reproduction/`) |
| `03_seeds_sensitivity_ablation.ipynb` | D2 | 5 seeds, one-at-a-time sensitivity, ablation, hard-voting checks. Needs `features_fusion59.csv` from notebook 02 (27 MB, not stored here; notebook 02 writes it) |
| `04_d3_multiseed_noise.ipynb` | D3 | All final results |

## Environment

Python 3.11 on Kaggle; scikit-learn, scikit-image, SciPy, pandas, NumPy, joblib, Matplotlib, TensorFlow (Keras). See `requirements.txt`.

## Licence

Code: MIT (see `LICENSE`). The WM-811K data belongs to its owners and is used under its Kaggle licence.
