# Hand Therapy Visualization - Complete Guide

## 📊 Overview
This guide explains how to use the Python visualization scripts for analyzing hand therapy progress from the Fruit Ninja game.

## 📁 Files

### 1. `multi_session_hand_therapy.py` (Main Script)
**Purpose:** Plot reaction time and fatigue analysis for the last 5 game sessions

**Features:**
- Plots all 5 games on the same graph with different colors
- Shows improvement trends across sessions
- Clean, therapist-friendly design
- Easy to update with new data

**What it generates:**
1. **Reaction Time Analysis** - All 5 games overlaid showing improvement
2. **Fatigue Analysis** - Performance degradation patterns across sessions
3. **Bonus Comparison Charts** - Bar charts showing improvement metrics

### 2. `hand_therapy_visualization.py` (Alternative)
**Purpose:** Generate summary graphs with individual session analysis

## 🚀 Quick Start

### Installation
```bash
pip install matplotlib numpy seaborn
```

### Running the Visualization
```bash
python multi_session_hand_therapy.py
```

This will generate:
- `multi_session_hand_therapy_progress.png` - Main dual graph
- `session_comparison_chart.png` - Summary bar charts
- Console output with detailed statistics

## 📈 Data Structure

### Current Dummy Data
```python
# Reaction times for 5 games (each game has 10 fruits)
reaction_times_all = [
    [280, 290, 275, ...],  # Game 1
    [250, 260, 245, ...],  # Game 2 (improvement!)
    [220, 235, 210, ...],  # Game 3
    [195, 210, 185, ...],  # Game 4
    [175, 185, 170, ...]   # Game 5 (best!)
]

# Fatigue trends (performance drop over time)
fatigue_trends_all = [
    [95, 92, 88, ...],     # Game 1 (bigger drop = more fatigue)
    [96, 94, 90, ...],     # Game 2
    [97, 95, 92, ...],     # Game 3
    [98, 96, 94, ...],     # Game 4
    [98, 97, 95, ...]      # Game 5 (smaller drop = better endurance!)
]
```

## 🔄 Updating with Real Game Data

### Method 1: Manual Update
Replace the dummy arrays with your actual game data:

```python
reaction_times_all = [
    your_game_1_data,
    your_game_2_data,
    your_game_3_data,
    your_game_4_data,
    your_game_5_data
]
```

### Method 2: Using the Update Function
```python
# After each new game, call:
update_with_new_game(new_reaction_times, new_fatigue_trend)

# Example:
new_reaction_times = [165, 170, 160, 175, 168, 180, 165, 170, 168, 172]
new_fatigue_trend = [99, 98, 96, 94, 93, 91, 89, 88, 87, 86]
update_with_new_game(new_reaction_times, new_fatigue_trend)
```

## 📊 Graph Interpretations

### Graph 1: Reaction Time Analysis
- **X-axis:** Fruit number (1-10)
- **Y-axis:** Reaction time in milliseconds
- **Lines:** Each game's reaction times
- **Interpretation:** Lower = faster reactions = better progress
- **Trend:** Games getting faster (blue to green gradient)

### Graph 2: Fatigue Analysis
- **X-axis:** Time/Fruit index
- **Y-axis:** Performance percentage
- **Lines:** Each game's performance over time
- **Interpretation:** Higher = better endurance
- **Trend:** Smaller performance drop = improved endurance

### Comparison Charts
- **Session averages:** Shows overall improvement across sessions
- **Fatigue drops:** Measures how much performance degrades during each session

## 💡 Key Metrics Explained

1. **Reaction Time Improvement**
   - First game: 277ms average
   - Last game: 177ms average
   - **Improvement: 100ms (36% faster)**

2. **Endurance Improvement**
   - First game: 30% performance drop
   - Last game: 17% performance drop
   - **Improvement: Better stamina**

## 🔗 Integration with Your Web App

The React graphs in your web app (`progress-page.tsx`) automatically:
1. Load game data from `localStorage`
2. Display in 3 interactive charts:
   - Reaction Time Analysis
   - Accuracy Improvement
   - Fatigue Analysis

## 🎨 Customization

### Change Colors
```python
colors = ['#your', '#color', '#palette', '#here', '##']
```

### Adjust Data Points
```python
# Change number of fruits per game (currently 10)
fruits_per_game = 10
```

### Modify Graph Size
```python
plt.rcParams['figure.figsize'] = (your_width, your_height)
```

## 📝 Notes

- Data is maintained for last 5 sessions only (sliding window)
- All graphs use dummy data until connected to real game sessions
- Results are saved as high-resolution PNG files (300 DPI)
- Suitable for therapist reports and patient progress tracking

## 🐛 Troubleshooting

**Issue:** Graphs not showing
- **Solution:** Make sure matplotlib backend is set: `plt.show()`

**Issue:** Colors not displaying
- **Solution:** Install seaborn: `pip install seaborn`

**Issue:** Font issues
- **Solution:** Ensure Arial font is available or change to a system font

