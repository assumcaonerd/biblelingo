"""Fit on two voices. Evaluate acoustic word matching on three different voices."""

import json
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

pairs = json.loads(Path("train.json").read_text(encoding="utf-8"))
x, y, test = [], [], []
for pair in pairs:
    for row in pair["data"]:
        x.append(row[:4])
        y.append(pair["label"])
        test.append(pair["speaker"] not in {"af_sky", "am_eric"})

x, y, test = np.asarray(x), np.asarray(y), np.asarray(test)
model = LogisticRegression(class_weight="balanced").fit(x[~test], y[~test])
print("Weights", model.coef_[0], "Intercept", model.intercept_[0])
print("Holdout word AUC", roc_auc_score(y[test], model.predict_proba(x[test])[:, 1]))
