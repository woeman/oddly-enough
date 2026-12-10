"""Draw the November comparison from the archived C3S release."""
import csv
from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib.ticker import MultipleLocator

root = Path(__file__).resolve().parent
with (root / "era5-global-monthly.csv").open() as stream:
    records = csv.DictReader(line for line in stream if not line.startswith("#"))
    november = [(int(r["date"][:4]), float(r["anom_1850_1900"]))
                for r in records if r["date"][5:7] == "11"]
years, anomalies = zip(*november)
ink, paper = "#30305d", "#f7f0df"
fig, ax = plt.subplots(figsize=(8.2, 5.2), facecolor=paper)
fig.subplots_adjust(left=.105, right=.90, top=.76, bottom=.19)
fig.text(.06, .91, "November crosses two degrees", fontsize=24, fontfamily="serif", color=ink)
fig.text(.06, .84, "Global November air temperature relative to the 1850–1900 November mean (°C)", fontsize=10, color=ink)
ax.set_facecolor(paper)
ax.plot(years, anomalies, color=ink, linewidth=1.7)
ax.scatter(years[-1], anomalies[-1], color=ink, zorder=3)
ax.annotate(f"{anomalies[-1]:.2f}°C", november[-1], xytext=(-6, 7),
            textcoords="offset points", ha="right", color=ink, fontweight="bold")
ax.grid(axis="y", color=ink, alpha=.15)
ax.set_ylim(-.5,2.35)
ax.yaxis.set_major_locator(MultipleLocator(.5))
ax.set_xticks([1940,1960,1980,2000,2026])
ax.tick_params(length=0, labelcolor=ink, pad=7)
ax.spines[:].set_visible(False)
fig.text(.06,.065,"November observations, 1940–2026   ·   Source: C3S/ECMWF, ERA5", color=ink, fontsize=10)
fig.savefig(root / "november-temperature.png", dpi=160)
