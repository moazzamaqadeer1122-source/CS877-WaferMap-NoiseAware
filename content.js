module.exports = (K) => {
  const { P, H1, H2, gap, caption, table, note, figure, runs, COL, FULL, FONT, sz, Paragraph, TextRun, AlignmentType } = K;
  const title = "Noise-Aware Training of a Feature-Based Ensemble for Robust Wafer Map Defect Classification";
  const REPO = "https://github.com/moazzamaqadeer1122-source/CS877-WaferMap-NoiseAware (release d3-final)";

  // ---------------- title block (1 column) ----------------
  const head = [
    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 160 }, children: [new TextRun({ text: title, font: FONT, size: sz(22) })] }),
    new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: "MOAZZAMA QADEER", font: FONT, size: sz(11), bold: true })] }),
    new Paragraph({ spacing: { after: 40 }, children: runs("School of Electrical Engineering and Computer Science (SEECS), National University of Sciences and Technology (NUST), Islamabad, Pakistan. Registration No. 581273.", { size: sz(8) }) }),
    new Paragraph({ spacing: { after: 120 }, border: { bottom: { style: "single", size: 6, color: "000000", space: 6 } },
      children: runs("*This document is the Results and Discussion section of the manuscript, prepared in the format of IEEE Access for CS877 Project Deliverable 3. Code, raw results and the commands that regenerate every table and figure are available at " + REPO + ".*", { size: sz(8) }) }),
  ];

  // ---------------- Section 2: Results A-B ----------------
  const s2 = [
    H1("I. Results"),
    P("This section reports the results of the proposed noise-aware training on the WM-811K benchmark, compared with the reproduced ensemble of Lee *et al.* [1] and with a recent convolutional network evaluated on exactly the same data split. Every number is the mean and standard deviation over five random seeds unless stated otherwise. The section first describes the protocol, then gives the main results, the comparison with published work, a sensitivity analysis, an error analysis and the computational cost, and closes with the remaining gap to the original paper."),
    H2("A. Experimental Setup"),
    P("**Data.** We use the 25,519 labelled defect maps of WM-811K [2] in eight classes: Center, Donut, Edge-Loc, Edge-Ring, Loc, Random, Scratch and Near-full. Each map is a grid in which 0 marks a position without a die, 1 a die that passed and 2 a die that failed. The classes are strongly imbalanced: Edge-Ring has 9,680 maps and Near-full only 149."),
    P("**Split and sampling.** For every seed the maps are split 75/25 with stratification. The test set holds 6,380 wafers, and its class counts are identical to those in the confusion matrix of the original paper (Table 16 in [1]), so both studies evaluate on the same kind of split. Random oversampling to 3,000 maps per class is applied to the training set only, after the split, so that no copy of a test wafer can reach training."),
    P("**Baseline.** The baseline is our reproduction of the best model of [1]: each map is described by 59 handcrafted features (13 regional failure densities, 40 Radon-transform statistics and 6 geometric properties of the largest failure region), and a weighted soft-voting ensemble combines a k-nearest-neighbour classifier (k = 6), a decision tree (depth 14) and a multilayer perceptron (one hidden layer of 150 units). The three voting weights are searched over {1, 2, 3} on a 20% validation split of the training data; the test set is never used for this choice."),
    P("**Proposed method.** Noise-aware training adds, for every training wafer, one extra copy in which each die flips between pass and fail with probability 3%. Positions without a die are never changed. The features are recomputed on the noisy copy, and the same ensemble and the same weight search are applied to the doubled training set. The flip rate of 3% and the use of one copy were fixed in Deliverable 2, before the experiments reported here."),
    P("**Test noise.** To model die-level tester errors, every die of a test wafer is flipped with probability p ∈ {0, 1, 3, 5, 10}%. Within one seed, all methods are scored on the same noisy test wafers, so differences between methods are paired."),
    P("**Comparison on the same split.** We re-implemented the lightweight CBAM-CNN of Khatun *et al.* [4], which places convolutional block attention modules [7] after two convolutional layers. Maps are resized to 26 × 26 and one-hot encoded (no die, pass, fail); the network is trained with Adam (learning rate 10⁻³, batch 128) for at most 30 epochs with early stopping on a 10% validation split. It uses the same training wafers, seeds and noisy test wafers as the ensemble. We also trained it with the same noisy copies to test whether the idea transfers to a deep model."),
    P("**Metrics and statistics.** We report accuracy and macro-averaged F1, which gives the same weight to all eight classes and is therefore more informative under class imbalance. Seeds 42, 0, 1, 2 and 3 control the split, the sampling, the model initialisation and the noise. Gains are paired by seed and tested with a two-sided paired t-test (n = 5). The success criterion stated in Deliverable 2 is a mean gain larger than twice the standard deviation of the baseline across seeds. All experiments ran in one Kaggle session with four CPU cores and an NVIDIA T4 GPU (used only by the CNN), using scikit-learn [8] and TensorFlow; the complete run took 88 minutes."),
    H2("B. Main Results"),
    P("Table I gives accuracy and macro F1 for the four methods at each noise level, and Fig. 1 plots the accuracy. On clean wafers the proposed method reaches 91.09 ± 0.46% against 90.94 ± 0.37% for the baseline, with the same macro F1 of 0.881. The paired difference is +0.15 ± 0.53 points (p = 0.56), so noise-aware training costs nothing measurable on clean data. A single-seed run in Deliverable 2 had suggested a cost of about half a point; with five seeds this cost disappears into the normal seed variation."),
    ...caption("I", "Accuracy and macro F1 on WM-811K (8 classes) under die-level test noise, mean ± std over 5 seeds"),
    table(COL, [11, 41, 26, 22], ["Noise", "Method", "Accuracy (%)", "Macro F1"], [
      ["0%", "Baseline [1] (reproduced)", "90.94 ± 0.37", "0.881 ± 0.006"],
      ["", "**Noise-aware (ours)**", "**91.09 ± 0.46**", "**0.881 ± 0.011**"],
      ["", "CBAM-CNN [4] (re-impl.)", "83.15 ± 1.02", "0.791 ± 0.010"],
      ["", "CBAM-CNN + noise-aware", "84.09 ± 0.27", "0.796 ± 0.007"],
      ["1%", "Baseline [1] (reproduced)", "90.45 ± 0.29", "0.875 ± 0.005"],
      ["", "**Noise-aware (ours)**", "**90.77 ± 0.52**", "**0.877 ± 0.009**"],
      ["", "CBAM-CNN [4] (re-impl.)", "82.25 ± 1.14", "0.782 ± 0.011"],
      ["", "CBAM-CNN + noise-aware", "83.19 ± 0.30", "0.786 ± 0.006"],
      ["3%", "Baseline [1] (reproduced)", "88.95 ± 0.44", "0.855 ± 0.005"],
      ["", "**Noise-aware (ours)**", "**89.72 ± 0.45**", "**0.863 ± 0.008**"],
      ["", "CBAM-CNN [4] (re-impl.)", "80.33 ± 1.57", "0.764 ± 0.011"],
      ["", "CBAM-CNN + noise-aware", "81.67 ± 0.57", "0.771 ± 0.005"],
      ["5%", "Baseline [1] (reproduced)", "87.18 ± 0.19", "0.830 ± 0.010"],
      ["", "**Noise-aware (ours)**", "**88.57 ± 0.49**", "**0.848 ± 0.012**"],
      ["", "CBAM-CNN [4] (re-impl.)", "78.01 ± 1.39", "0.740 ± 0.014"],
      ["", "CBAM-CNN + noise-aware", "79.74 ± 0.74", "0.752 ± 0.012"],
      ["10%", "Baseline [1] (reproduced)", "80.43 ± 0.20", "0.727 ± 0.006"],
      ["", "**Noise-aware (ours)**", "**83.14 ± 0.58**", "**0.769 ± 0.012**"],
      ["", "CBAM-CNN [4] (re-impl.)", "69.52 ± 2.18", "0.665 ± 0.018"],
      ["", "CBAM-CNN + noise-aware", "71.87 ± 3.08", "0.680 ± 0.020"],
    ], { shade: [1, 5, 9, 13, 17], leftCols: [1] }),
    note("Test set: 6,380 wafers per seed. Noise = share of dies flipped between pass and fail. Higher is better for both metrics. Best value at each noise level in bold.", COL),
    P("The advantage grows with the amount of noise. Table II gives the paired gains. At 1% noise the gain is +0.31 points and not significant, at 3% it is +0.76 points (p = 0.019) and positive for all five seeds, at 5% it is +1.39 points (p = 0.005), and at 10% it reaches +2.71 ± 0.76 points (p = 0.001), with macro F1 rising from 0.727 to 0.769. Between clean and 10% noise the baseline loses 10.5 points of accuracy and the proposed method 8.0 points, a drop about one quarter smaller. The success criterion set in Deliverable 2 is met at 5% and 10% noise, where the gain is more than seven times the seed standard deviation of the baseline, but not at 3% noise, where the gain of 0.76 points is below the threshold of 0.89 points. The hypothesis is therefore confirmed for moderate and heavy noise; for light noise the effect is consistent in sign but too small to claim."),
    ...caption("II", "Paired gain of noise-aware training over the reproduced baseline (5 seeds)"),
    table(COL, [12, 22, 15, 12, 13, 26], ["Noise", "Δ Accuracy (points)", "Δ Macro F1", "p-value", "Seeds > 0", "Gain > 2σ of baseline?"], [
      ["0%", "+0.15 ± 0.53", "+0.001", "0.56", "2 / 5", "No (0.74)"],
      ["1%", "+0.31 ± 0.46", "+0.002", "0.20", "3 / 5", "No (0.57)"],
      ["3%", "+0.76 ± 0.45", "+0.008", "0.019", "5 / 5", "No (0.89)"],
      ["5%", "**+1.39 ± 0.56**", "+0.018", "0.005", "5 / 5", "**Yes (0.38)**"],
      ["10%", "**+2.71 ± 0.76**", "+0.042", "0.001", "5 / 5", "**Yes (0.40)**"],
    ]),
    note("Δ = ours − baseline on the same seed and the same noisy test wafers. p-value: two-sided paired t-test. The value in brackets is the threshold, twice the standard deviation of the baseline across seeds.", COL),
    P("The re-implemented CBAM-CNN reaches 83.15 ± 1.02% on clean wafers, 7.8 points below the reproduced ensemble on the same split, and it degrades faster: at 10% noise it falls to 69.52%, a loss of 13.6 points. The feature ensemble is therefore more accurate at every noise level, and the margin widens from 7.8 to 10.9 points (p < 0.001 at all levels). Adding the same noisy copies to the CNN raises its mean accuracy at every level, by 0.94 points on clean data and 2.34 points at 10% noise, but the effect is not stable: one of the five seeds loses 4.4 points at 10% noise and the paired test is not significant (p = 0.32). The idea transfers to the deep model only partially, while for the feature ensemble it improves every seed."),
    ...figure("fig/f1_noise.png", 3.4, 1, "Accuracy against the share of dies flipped in the test wafers (WM-811K, 8 classes, mean ± std over five seeds; higher is better). Solid lines: feature-based soft-voting ensembles. Dashed lines: re-implemented CBAM-CNN [4]."),
  ];

  // ---------------- Section 3: Table III full width ----------------
  const s3 = [
    ...caption("III", "Published results on WM-811K compared with this work (values as reported; protocols differ)"),
    table(FULL, [21, 10, 15, 13, 16, 25], ["Method (year)", "Classes", "Maps used", "Split", "Clean accuracy", "Die-flip noise result"], [
      ["Weighted soft voting, Lee *et al.* [1] (2025)", "8", "25,519", "not reported", "95.09% (F1 0.95)", "not evaluated"],
      ["ResNet-34 CNN, Choi *et al.* [3] (2026)", "8", "25,519", "70/15/15", "94.13 ± 0.25%", "77.72% at 1%; 73.59% at 2% (clean training)"],
      ["CNN-ESN hybrid, Choi *et al.* [3] (2026)", "8", "25,519", "70/15/15", "94.74 ± 0.24%", "79.81% at 1%; 75.86% at 2% (clean training)"],
      ["CBAM-CNN, Khatun *et al.* [4] (2026)", "9", "14,366 (filtered)", "70/10/20", "99.88%", "not evaluated"],
      ["PSS-HNet, Song *et al.* [5] (2026)", "9", "172,950", "80/20", "97.80 ± 0.02% (macro F1 0.910)", "not evaluated"],
      ["CBAM-CNN [4], our re-implementation", "8", "25,519", "75/25", "83.15 ± 1.02%", "82.25% at 1%; 69.52% at 10%"],
      ["Reproduced baseline [1], this work", "8", "25,519", "75/25", "90.94 ± 0.37%", "90.45% at 1%; 80.43% at 10%"],
      ["**Noise-aware training, this work**", "8", "25,519", "75/25", "**91.09 ± 0.46%**", "**90.77% at 1%; 83.14% at 10% (noisy copies in training)**"],
    ], { font: 7.5, shade: [7] }),
    note("Classes, subsets and splits differ between rows, so clean accuracies are not directly comparable. Nine-class results include the 'none' class, which is the easiest and largest class. Die-flip noise in [3] flips each die with probability p; our noise model is the same in principle but was implemented independently.", FULL),
  ];

  // ---------------- Section 4: C (comparison), D sensitivity, E error analysis ----------------
  const s4 = [
    H2("C. Comparison with Published Results"),
    P("Table III places the results next to recent work on WM-811K. The reported numbers come from different class sets, subsets and splits, so they cannot be ranked directly, and we treat them as context rather than as a leaderboard. Three observations hold despite this."),
    P("First, on clean data, recent deep models report higher accuracy than the feature ensemble: 94.1–94.7% for the CNNs of Choi *et al.* [3] on the same eight-class subset, 97.8% for the hybrid network of Song *et al.* [5] and 99.88% for the CBAM-CNN of Khatun *et al.* [4] on nine classes. Our re-implementation of the CBAM-CNN on our protocol reached only 83.2%. This gap most likely reflects differences that we did not reproduce, such as their filtered subset of 14,366 maps, the inclusion of the easy 'none' class, their preprocessing and their tuning; it should not be read as a judgement of [4]. It does show, however, that a published clean accuracy does not carry over automatically to a different protocol."),
    P("Second, robustness to die-level noise is rarely evaluated. Of the five methods in Table III, only Choi *et al.* [3] test die flips, and they train on clean data only. Their ResNet-34 drops from 94.1% to 77.7% when only 1% of dies are flipped, and their noise-robust hybrid drops from 94.7% to 79.8%. Under our protocol, the feature ensemble loses 0.5 points at 1% noise and keeps 80.4% even at 10% noise, ten times more flips; with noise-aware training it keeps 83.1%. Even our CBAM-CNN loses only 0.9 points at 1% noise. The very steep drop in [3] may therefore depend on how flipped dies interact with their input representation, which we cannot verify from the paper; the two noise generators were implemented independently."),
    P("Third, the original ensemble [1] reports 95.09%, which we could not reproduce; the remaining gap is analysed in Section I-G. The contribution of this work is therefore not a higher clean accuracy but a cheap training change that makes a light, interpretable model clearly more robust to tester errors, a property that none of [1], [4] and [5] reports."),
    H2("D. Sensitivity to the Noise-Aware Settings"),
    P("Table IV and Fig. 2 vary the two settings of the method: the flip rate used to create the training copies (1, 3 or 5%) and the number of noisy copies per wafer (one or two). This analysis uses three seeds (42, 0 and 1) and the same noisy test wafers as before."),
    ...caption("IV", "Sensitivity to the training flip rate and number of noisy copies (accuracy %, mean ± std over 3 seeds)"),
    table(COL, [26, 17, 17, 22, 18], ["Training setting", "Clean", "5% noise", "10% noise", "Fit time (s)"], [
      ["No noisy copy (baseline)*", "90.94", "87.18", "80.43", "38"],
      ["1% flips, 1 copy", "91.26 ± 0.52", "87.87 ± 0.57", "81.40 ± 0.05", "84"],
      ["3% flips, 1 copy (main)", "91.28 ± 0.55", "88.72 ± 0.54", "83.29 ± 0.76", "68"],
      ["3% flips, 2 copies", "90.97 ± 0.52", "88.43 ± 0.55", "83.70 ± 0.46", "105"],
      ["**5% flips, 1 copy**", "90.90 ± 0.39", "**88.78 ± 0.58**", "**84.75 ± 0.15**", "78"],
    ], { shade: [2] }),
    note("*Baseline values are the five-seed means of Table I. Fit time includes the weight search on the validation split and excludes feature extraction.", COL),
    P("Robustness rises with the training flip rate. Copies with only 1% flips are too clean to teach much: at 10% test noise they improve the baseline by about one point. Copies with 5% flips give the best result at 10% noise, 84.75%, which is 1.5 points above the 3% setting and 4.3 points above the baseline, and they do not reduce clean accuracy (90.90% against 90.94% for the baseline). A second noisy copy at 3% adds 0.4 points at 10% noise but makes training 53% slower and slightly lowers clean accuracy. Within the tested range the method is therefore not fragile: every setting improves over the baseline under noise, and none costs more than a few tenths of a point on clean data."),
    P("We keep the 3% setting as the main result because it was fixed before these experiments. Choosing 5% now, after looking at the test noise levels, would tune the method on the test data. A fair choice of the flip rate needs a separate validation noise level and is left to the final version of the study."),
    ...figure("fig/f3_sweep.png", 3.4, 2, "Accuracy against test noise for four noise-aware training settings (mean over three seeds) and the baseline without noisy copies (dashed). Higher is better."),
    H2("E. Error Analysis"),
    P("**Per-class behaviour.** Table V lists the F1 score of each class. On clean wafers the two models are almost identical: no class changes by more than 0.010, and the largest change is a small loss on Scratch (0.775 to 0.765). Under 10% noise, noise-aware training improves all eight classes (Fig. 3). The largest gains are on Random (+0.110, from 0.593 to 0.703), Donut (+0.072) and Scratch (+0.071, from 0.439 to 0.510); the smallest are on Center (+0.009) and Edge-Ring (+0.015), which are large and visually strong patterns that noise does not hide. Scratch, Random and Loc remain the hardest classes for both models under noise."),
    ...caption("V", "Per-class F1 on clean wafers and at 10% test noise (mean over 5 seeds)"),
    table(COL, [22, 16, 16, 16, 16, 14], ["Class", "Clean, base", "Clean, ours", "10%, base", "10%, ours", "Δ at 10%"], [
      ["Center", "0.962", "0.962", "0.904", "0.913", "+0.009"],
      ["Donut", "0.852", "0.856", "0.660", "0.732", "+0.072"],
      ["Edge-Loc", "0.859", "0.865", "0.747", "0.772", "+0.025"],
      ["Edge-Ring", "0.976", "0.978", "0.941", "0.956", "+0.015"],
      ["Loc", "0.796", "0.794", "0.645", "0.664", "+0.019"],
      ["Random", "0.901", "0.910", "0.593", "0.703", "**+0.110**"],
      ["Scratch", "0.775", "0.765", "0.439", "0.510", "**+0.071**"],
      ["Near-full", "0.923", "0.922", "0.886", "0.904", "+0.018"],
    ]),
    note("base = reproduced baseline; ours = noise-aware training. Standard deviations are in table_perclass.csv of the release.", COL),
    ...figure("fig/f2_perclass.png", 3.4, 3, "Per-class F1 at 10% test noise (mean ± std over five seeds). Noise-aware training improves every class; the largest gains are on Random, Donut and Scratch."),
    P("**Where the errors move.** Fig. 4 shows how the confusion matrix changes at 10% noise for seed 42. The clearest effect concerns the Random class. Scattered flipped dies make a wafer look like a Random pattern, and the baseline assigns 308 non-Random wafers to Random. Noise-aware training reduces these false Random predictions to 208, a drop of 32%, and moves the wafers back to their true classes, mainly Edge-Loc, Edge-Ring and Loc. It also recovers line patterns: Scratch wafers classified correctly rise from 107 to 173 out of 298, and correct Edge-Ring wafers rise by 43."),
    ...figure("fig/f4_confdiff.png", 3.2, 4, "Change in the confusion matrix at 10% test noise (noise-aware training minus baseline, seed 42; counts of wafers). Blue on the diagonal means more correct predictions; red off the diagonal means fewer errors."),
    P("The change is not free. The proposed model is more willing to predict Scratch: false Scratch predictions rise from 99 to 180, mostly Loc wafers (+44) and Edge-Loc wafers (+22) read as scratches. Counting individual wafers at 10% noise, 314 are fixed by the new model and 179 are broken, a net gain of 135 wafers (2.1% of the test set). On clean wafers 130 are fixed and 132 broken, so the changes cancel."),
  ];

  // ---------------- Section 5: Fig 5 full width ----------------
  const s5 = [
    ...figure("fig/f5_examples.png", 7.0, 5, "Examples from the test set (seed 42). (a)–(d): wafers at 10% noise that the baseline misclassifies and noise-aware training classifies correctly; the baseline mistakes scattered flipped dies for a Random or Loc pattern. (e)–(h): clean wafers that the baseline classifies correctly and noise-aware training gets wrong; most lie on the boundary between classes defined by location (Loc against Edge-Loc), contain a line inside another pattern (Center with a vertical line read as Scratch), or are dense enough to resemble Random (Donut). Colours: dark = no die, teal = pass, yellow = fail."),
  ];

  // ---------------- Section 6: cost, gap, discussion, references ----------------
  const s6 = [
    P("**Failure cases.** Fig. 5 shows typical examples of both directions. In the fixed cases (a)–(d), the defect pattern is still visible to a human under the noise, but the baseline reads the extra scattered failures as a Random or Loc pattern. The broken clean cases (e)–(h) are mostly ambiguous wafers: a Loc cluster touching the edge becomes Edge-Loc, a Center wafer with a vertical line of failures becomes Scratch, and a dense Donut becomes Random. Several of these could reasonably carry either label, which suggests that part of the remaining error comes from fuzzy class boundaries and possibly from label noise in WM-811K rather than from the method."),
    H2("F. Computational Cost"),
    P("Table VI compares the cost of the methods. Feature extraction dominates inference for the ensembles: it takes 6.8 ms per wafer on four CPU cores, while the ensemble itself takes 0.09 ms (baseline) or 0.19 ms (proposed). Inference becomes slower only because the k-nearest-neighbour member searches twice as many stored training rows; the total time per wafer stays at about 7 ms. Training is more expensive: fitting rises from 38 s to 90 s, and extracting features from the noisy copies adds 76 s, so one training run takes under three minutes on a CPU instead of under one. Because the k-nearest-neighbour member stores its training data, the saved model doubles from 11.4 MB to 22.4 MB. The CBAM-CNN is much smaller, with 154,022 parameters (0.6 MB), but it needs a GPU to train in comparable time and is clearly less accurate in our setting."),
    ...caption("VI", "Computational cost per method (mean over 5 seeds; Kaggle, 4 CPU cores, NVIDIA T4)"),
    table(COL, [30, 14, 16, 18, 22], ["Method", "Training rows", "Fit time (s)", "Inference (ms/wafer)", "Model size / parameters"], [
      ["Baseline [1] (reproduced)", "24,000", "38 ± 9", "0.09 + 6.8*", "11.4 MB; MLP 10,208"],
      ["Noise-aware (ours)", "48,000", "90 ± 13 + 76†", "0.19 + 6.8*", "22.4 MB; MLP 10,208"],
      ["CBAM-CNN [4] (re-impl.)", "24,000", "31 ± 7 (GPU)", "0.13 (GPU)", "0.6 MB; 154,022"],
      ["CBAM-CNN + noise-aware", "48,000", "47 ± 9 (GPU)", "0.11 (GPU)", "0.6 MB; 154,022"],
    ]),
    note("*Ensemble time plus feature extraction (6.8 ms per wafer, four cores). †Extraction of features from the noisy training copies. Model size of the ensembles is the pickled model and is dominated by the stored k-NN training data.", COL),
    H2("G. Remaining Gap to the Original Paper"),
    P("Our reproduced baseline reaches 90.94 ± 0.37%, while the original paper reports 95.09% for the same model [1]. The gap of 4.15 points is about eleven times the seed standard deviation, so it is not chance. Table VII summarises the checks made to explain it. Because the class counts of our test set equal those of the paper, the data and the split are not the cause. Eight configurations that differ in settings the paper does not report give between 86.1% and 91.1%, and the best is the variant without any class balancing. As a diagnostic only, we also chose the voting weights directly on the test set, which is not a valid result; even this reaches at most 91.1%."),
    ...caption("VII", "Unreported settings tested for the reproduction gap (seed 42, clean test set)"),
    table(COL, [40, 18, 21, 21], ["Configuration", "Accuracy (%)", "Weights tuned on test (diag.)", "At least one member correct"], [
      ["A. Reproduction (baseline)", "90.77", "90.89", "95.46"],
      ["B. k-NN with k = 4", "90.72", "91.02", "95.41"],
      ["C. No feature scaling", "86.08", "86.82", "93.72"],
      ["D. Weight grid 1–5", "90.77", "90.89", "95.46"],
      ["E. Oversample to majority size", "90.42", "90.50", "95.74"],
      ["F. No class balancing", "**91.14**", "91.14", "95.75"],
      ["G. k-NN on Radon-mean features", "90.69", "90.69", "95.47"],
      ["H. MLP with two hidden layers", "90.11", "90.33", "95.19"],
    ]),
    note("The last two columns are diagnostics, not results: they show the best accuracy that any weighting could reach and the share of test wafers that at least one member classifies correctly. Paper [1]: 95.09%.", COL),
    P("The last column of Table VII gives a ceiling: no vote among the three members can be right on a wafer that all three misclassify, and only 93.7–95.8% of test wafers have at least one correct member. The reported 95.09% lies at this ceiling, which would require the averaging ensemble to choose the correct member on almost every wafer. Since the paper's own tables also show its ensemble about nine points above its best single member, while in our runs the same ensemble gains only about half a point over its best member (90.77% against 90.28% for the MLP), the most likely explanation is a step or setting that the paper does not describe. Without the authors' code this cannot be confirmed, and we therefore report the reproduction as partial and compare all new results with our own reproduced baseline."),

    H1("II. Discussion"),
    H2("A. Interpretation"),
    P("The features of the ensemble are computed from the positions of failed dies. Random pass-to-fail flips add scattered failures across the whole wafer: they raise the failure density in every region, flatten the Radon profiles and can change the shape of the largest failure region. A noisy wafer therefore moves through feature space towards the Random class, which is exactly where the baseline sends its extra errors (Fig. 4). Training copies with flipped dies show the classifier that a pattern plus scattered noise still belongs to the original class, so the decision boundaries become wider around each pattern. This explains why the gain grows with the noise level, why the largest per-class gains appear on Random, Donut and Scratch, which are the classes most easily confused with scatter, and why the clean accuracy is unchanged: with 3% of dies flipped, the copies keep the pattern intact and act as a mild regulariser rather than as a new task."),
    P("The comparison with the CNN points in the same direction. Handcrafted features aggregate many dies into regional densities and projections, which average out isolated flips, while a convolutional network reads every pixel and has to learn this invariance from data. In our experiments the CNN lost more accuracy under noise than the ensemble, and the noisy copies helped it less consistently."),
    H2("B. Relation to Previous Work"),
    P("Relative to the reproduced paper [1], this work confirms that a weighted soft-voting ensemble of light classifiers is a strong model for WM-811K, although not at the reported 95%, and it adds an evaluation that the paper lists as future work: behaviour under noise. Relative to Choi *et al.* [3], who make the model robust by changing the architecture and train on clean data only, this work changes only the training data and keeps the model; the two ideas are complementary and could be combined. Relative to Jo and Kim [6], who design wafer-specific augmentations to learn from few labels, this work uses a wafer-specific augmentation for a different goal, robustness to tester errors; both studies suggest that augmentations should follow the physics of the wafer rather than generic image transforms. Recent deep models [4], [5] report higher clean accuracy under other protocols but do not report robustness, so the two lines of work answer different questions."),
    H2("C. Limitations"),
    P("The study has several limitations. (1) The noise is synthetic: dies flip independently and with equal probability in both directions, whereas real tester errors are often clustered, for example by a faulty probe needle, or one-directional, turning good dies into failures. (2) Training and test noise come from the same generator, which is the most favourable case; the effect of a mismatch between the two is not measured. (3) All results use one dataset from one manufacturer, collected about a decade ago. (4) The CBAM-CNN was re-implemented without tuning and performs far below the published value, so it is a weak representative of modern deep models. (5) Five seeds give limited statistical power: the effects at 0% and 1% noise can be neither confirmed nor ruled out. (6) The gap to the original paper remains unexplained. (7) The flip rate of 3% was set in advance; the sensitivity analysis suggests that 5% is better under heavy noise, but this was observed on the test noise levels and still needs a separate validation."),
    H2("D. Threats to Validity"),
    P("**Internal validity.** All methods share the same seeds, splits, training wafers and noisy test wafers, so differences are paired. Weights and early stopping use validation data only, and oversampling happens after the split, which rules out the leakage we tested for in Deliverable 2. **Statistical conclusion validity.** We test five noise levels; with a Bonferroni correction the gains at 5% (p = 0.025) and 10% (p = 0.007) remain significant, while the gain at 3% (p = 0.09) does not. **Construct validity.** Accuracy rewards the large classes, so we report macro F1 throughout, and die flips are a proxy for, not a measurement of, tester errors. **External validity.** Other fabs, wafer sizes, defect mixes and noise types may behave differently; a second dataset such as MixedWM38 would test this."),
    H2("E. Implications for Practice"),
    P("For a fab that already uses a feature-based classifier, noise-aware training is an inexpensive retrofit: it needs no new model, no GPU and no change at inference, and it adds about two minutes of CPU time per training run. The flip rate should be chosen near the expected tester error rate; in our data, 3–5% gave the best balance between clean and noisy accuracy. Engineers should watch the Scratch class, because the robust model raises more Scratch alarms on Loc and Edge-Loc wafers, and whether such false alarms are acceptable depends on the cost of a missed scratch. Where memory is limited, the k-nearest-neighbour member could be replaced or its stored data reduced, since it is the only part whose size doubles. Finally, robustness to tester noise should be reported next to clean accuracy in wafer-map studies: in our comparison, the model ranking stayed the same under noise, but the size of the margin changed considerably."),
    P("In summary, adding one noisy copy of each training wafer keeps the clean accuracy of the reproduced ensemble (91.1% against 90.9%) and improves accuracy under 10% die-level noise by 2.7 points, consistently across five seeds, with all eight classes gaining in F1 and a modest training-time cost."),

    H1("References"),
    ...[
      "[1] C.-Y. Lee, M. Pleva, D. Hládek, C.-W. Lee, and M.-H. Su, “Ensemble learning for wafer defect pattern classification in the semiconductor industry,” *IEEE Access*, vol. 13, pp. 155714–155728, 2025, doi: 10.1109/ACCESS.2025.3604405.",
      "[2] M.-J. Wu, J.-S. R. Jang, and J.-L. Chen, “Wafer map failure pattern recognition and similarity ranking for large-scale data sets,” *IEEE Trans. Semicond. Manuf.*, vol. 28, no. 1, pp. 1–12, Feb. 2015.",
      "[3] H. Choi, D. Im, S. Oh, and J. Lee, “Noise-robust wafer map defect classification via CNN-ESN hybrid architecture,” *Micromachines*, vol. 17, no. 3, Art. no. 309, 2026, doi: 10.3390/mi17030309.",
      "[4] M. R. Khatun, F. A. Farid, S. Dhar, M. S. Islam, J. Uddin, and H. A. Karim, “CBAM-enhanced lightweight CNN for wafer map defect classification,” *Front. Electron.*, vol. 7, Art. no. 1750707, 2026, doi: 10.3389/felec.2026.1750707.",
      "[5] J. Song, S. Oh, J. Noh, M. Hahn, and J. Kim, “Integrating local and global features for wafer defect pattern classification via sequential hybrid architecture,” *Processes*, vol. 14, no. 7, Art. no. 1134, 2026, doi: 10.3390/pr14071134.",
      "[6] U. Jo and S. B. Kim, “Semi-supervised learning with wafer-specific augmentations for wafer defect classification,” *IEEE Access*, vol. 13, pp. 56–66, 2025, doi: 10.1109/ACCESS.2024.3522180.",
      "[7] S. Woo, J. Park, J.-Y. Lee, and I. S. Kweon, “CBAM: Convolutional block attention module,” in *Proc. Eur. Conf. Comput. Vis. (ECCV)*, 2018, pp. 3–19.",
      "[8] F. Pedregosa *et al.*, “Scikit-learn: Machine learning in Python,” *J. Mach. Learn. Res.*, vol. 12, pp. 2825–2830, 2011.",
    ].map((t) => new Paragraph({ children: runs(t, { size: sz(8) }), alignment: AlignmentType.JUSTIFIED, spacing: { after: 40 }, indent: { left: 300, hanging: 300 } })),
  ];

  return { title, sections: [
    { cols: 1, children: head }, { cols: 2, children: s2 }, { cols: 1, children: s3 },
    { cols: 2, children: s4 }, { cols: 1, children: s5 }, { cols: 2, children: s6 } ] };
};
