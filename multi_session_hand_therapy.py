import matplotlib.pyplot as plt
import numpy as np
import seaborn as sns
from matplotlib.colors import LinearSegmentedColormap

# Set clean, therapist-friendly style
sns.set_style("whitegrid")
plt.rcParams['figure.figsize'] = (16, 8)
plt.rcParams['font.size'] = 11
plt.rcParams['font.family'] = 'Arial'
plt.rcParams['axes.labelsize'] = 12
plt.rcParams['axes.titlesize'] = 14
plt.rcParams['xtick.labelsize'] = 10
plt.rcParams['ytick.labelsize'] = 10

# ==========================
# DATA STRUCTURE
# ==========================
# Each sublist contains reaction times for each fruit in that game
reaction_times_all = [
    [280, 290, 275, 285, 270, 295, 260, 285, 275, 280],  # Game 1
    [250, 260, 245, 255, 240, 270, 245, 260, 250, 255],  # Game 2
    [220, 235, 210, 225, 215, 240, 210, 230, 225, 220],  # Game 3
    [195, 210, 185, 200, 190, 215, 195, 210, 205, 200],  # Game 4
    [175, 185, 170, 180, 175, 195, 170, 185, 180, 175]   # Game 5
]

# Each sublist contains fatigue/performance degradation over time
fatigue_trends_all = [
    [95, 92, 88, 85, 82, 78, 75, 72, 68, 65],  # Game 1 (high fatigue)
    [96, 94, 90, 87, 85, 82, 79, 76, 73, 70],  # Game 2
    [97, 95, 92, 89, 87, 85, 82, 79, 76, 74],  # Game 3
    [98, 96, 94, 91, 89, 87, 85, 83, 80, 78],  # Game 4
    [98, 97, 95, 93, 91, 89, 87, 85, 83, 81]   # Game 5 (improved endurance)
]

# Color palette for the 5 games
colors = ['#E63946', '#F18F01', '#FFBE0B', '#219EBC', '#2A9D8F']  # Red to Green gradient
game_labels = ['Game 1', 'Game 2', 'Game 3', 'Game 4', 'Game 5']

# ==========================
# GRAPH 1: REACTION TIME ANALYSIS
# ==========================
fig = plt.figure(figsize=(16, 8))
fig.suptitle('Hand Therapy Progress: Reaction Time Analysis (Last 5 Sessions)', 
             fontsize=16, fontweight='bold', y=0.99)

ax1 = plt.subplot(1, 2, 1)

# Plot each game's reaction times
for i, (game_reaction_times, color, label) in enumerate(zip(reaction_times_all, colors, game_labels)):
    x_values = list(range(1, len(game_reaction_times) + 1))
    ax1.plot(x_values, game_reaction_times, marker='o', linewidth=2.5, 
             markersize=6, color=color, label=label, alpha=0.8)

# Add trend line for each game (optional improvement visualization)
for i, game_reaction_times in enumerate(reaction_times_all):
    x_values = list(range(1, len(game_reaction_times) + 1))
    z = np.polyfit(x_values, game_reaction_times, 1)
    p = np.poly1d(z)
    ax1.plot(x_values, p(x_values), '--', color=colors[i], 
             linewidth=1.5, alpha=0.4)

# Customize
ax1.set_xlabel('Fruit Number', fontweight='bold', fontsize=12)
ax1.set_ylabel('Reaction Time (ms)', fontweight='bold', fontsize=12)
ax1.set_title('Reaction Time Across Sessions', fontsize=14, fontweight='bold', pad=15)
ax1.grid(True, alpha=0.3, linestyle='--')
ax1.legend(loc='upper right', frameon=True, fancybox=True, shadow=True, fontsize=10)

# Add value annotations on last points for easy comparison
for i, game_reaction_times in enumerate(reaction_times_all):
    last_value = game_reaction_times[-1]
    ax1.annotate(f'{last_value}ms', (len(game_reaction_times), last_value),
                 textcoords="offset points", xytext=(10, 0), ha='left', 
                 fontsize=9, fontweight='bold', color=colors[i])

# ==========================
# GRAPH 2: FATIGUE ANALYSIS
# ==========================
ax2 = plt.subplot(1, 2, 2)

# Plot each game's fatigue trends
for i, (game_fatigue, color, label) in enumerate(zip(fatigue_trends_all, colors, game_labels)):
    x_values = list(range(1, len(game_fatigue) + 1))
    ax2.plot(x_values, game_fatigue, marker='s', linewidth=2.5, 
             markersize=6, color=color, label=label, alpha=0.8)

# Add smooth trend lines
for i, game_fatigue in enumerate(fatigue_trends_all):
    x_values = list(range(1, len(game_fatigue) + 1))
    # Use cubic interpolation for smooth curves
    x_smooth = np.linspace(min(x_values), max(x_values), 100)
    z = np.polyfit(x_values, game_fatigue, 3)
    p = np.poly1d(z)
    ax2.plot(x_smooth, p(x_smooth), '--', color=colors[i], 
             linewidth=1.5, alpha=0.3)

# Customize
ax2.set_xlabel('Time / Fruit Index', fontweight='bold', fontsize=12)
ax2.set_ylabel('Performance (%)', fontweight='bold', fontsize=12)
ax2.set_title('Fatigue Analysis: Endurance Improvement', fontsize=14, fontweight='bold', pad=15)
ax2.grid(True, alpha=0.3, linestyle='--')
ax2.legend(loc='lower right', frameon=True, fancybox=True, shadow=True, fontsize=10)

# Add performance drop annotation
for i, game_fatigue in enumerate(fatigue_trends_all):
    start_perf = game_fatigue[0]
    end_perf = game_fatigue[-1]
    perf_drop = start_perf - end_perf
    ax2.annotate(f'{perf_drop:.1f}% drop', (len(game_fatigue), end_perf),
                 textcoords="offset points", xytext=(10, -10), ha='left', 
                 fontsize=9, color=colors[i], style='italic')

# Adjust layout
plt.tight_layout(rect=[0, 0.03, 1, 0.96])

# Save the figure
plt.savefig('multi_session_hand_therapy_progress.png', dpi=300, bbox_inches='tight')
print("Graph saved as 'multi_session_hand_therapy_progress.png'")

# Display the plot
plt.show()

# ==========================
# SUMMARY STATISTICS
# ==========================
print("\n" + "="*70)
print("HAND THERAPY PROGRESS SUMMARY - LAST 5 SESSIONS")
print("="*70)

print("\n📊 REACTION TIME ANALYSIS:")
print("-" * 70)
for i, (game_reaction_times, label) in enumerate(zip(reaction_times_all, game_labels)):
    avg = np.mean(game_reaction_times)
    best = min(game_reaction_times)
    worst = max(game_reaction_times)
    std = np.std(game_reaction_times)
    print(f"{label}:")
    print(f"  Average: {avg:.1f}ms | Best: {best}ms | Worst: {worst}ms | Std Dev: {std:.1f}ms")

# Calculate improvement
first_game_avg = np.mean(reaction_times_all[0])
last_game_avg = np.mean(reaction_times_all[-1])
improvement = first_game_avg - last_game_avg
improvement_pct = (improvement / first_game_avg) * 100
print(f"\n🎯 Overall Improvement: {improvement:.1f}ms faster ({improvement_pct:.1f}% reduction)")

print("\n\n💪 FATIGUE ANALYSIS:")
print("-" * 70)
for i, (game_fatigue, label) in enumerate(zip(fatigue_trends_all, game_labels)):
    start_perf = game_fatigue[0]
    end_perf = game_fatigue[-1]
    perf_drop = start_perf - end_perf
    avg_perf = np.mean(game_fatigue)
    print(f"{label}:")
    print(f"  Starting: {start_perf}% | Ending: {end_perf}% | Drop: {perf_drop:.1f}% | Avg: {avg_perf:.1f}%")

# Calculate endurance improvement
first_game_drop = fatigue_trends_all[0][0] - fatigue_trends_all[0][-1]
last_game_drop = fatigue_trends_all[-1][0] - fatigue_trends_all[-1][-1]
endurance_improvement = first_game_drop - last_game_drop
print(f"\n🎯 Endurance Improvement: {endurance_improvement:.1f}% less fatigue across session")
print("="*70)

# ==========================
# FUNCTION TO UPDATE DATA AFTER EACH NEW GAME
# ==========================
def update_with_new_game(new_reaction_times, new_fatigue_trend):
    """
    Call this function after each new game to update the data arrays.
    Maintains only the last 5 games.
    
    Args:
        new_reaction_times: List of reaction times for the new game (one per fruit)
        new_fatigue_trend: List of fatigue/performance values for the new game
    """
    global reaction_times_all, fatigue_trends_all
    
    # Add new data
    reaction_times_all.append(new_reaction_times)
    fatigue_trends_all.append(new_fatigue_trend)
    
    # Keep only last 5 games
    if len(reaction_times_all) > 5:
        reaction_times_all = reaction_times_all[-5:]
    if len(fatigue_trends_all) > 5:
        fatigue_trends_all = fatigue_trends_all[-5:]
    
    print(f"\n✅ Game data updated! Now displaying last {len(reaction_times_all)} games.")
    print(f"📊 Average reaction time for new game: {np.mean(new_reaction_times):.1f}ms")
    print(f"💪 Fatigue drop for new game: {new_fatigue_trend[0] - new_fatigue_trend[-1]:.1f}%")

# Example usage:
# new_game_reactions = [165, 170, 160, 175, 168, 180, 165, 170, 168, 172]
# new_game_fatigue = [99, 98, 96, 94, 93, 91, 89, 88, 87, 86]
# update_with_new_game(new_game_reactions, new_game_fatigue)
# Then re-run the visualization code

# ==========================
# ADDITIONAL: SESSION COMPARISON CHART
# ==========================
print("\n\nGenerating additional comparison chart...")
fig2, ((ax3, ax4)) = plt.subplots(1, 2, figsize=(16, 6))

# Subplot 1: Average reaction time per session
session_numbers = [1, 2, 3, 4, 5]
avg_reaction_per_session = [np.mean(game) for game in reaction_times_all]

ax3.bar(session_numbers, avg_reaction_per_session, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)
ax3.set_xlabel('Session Number', fontweight='bold')
ax3.set_ylabel('Average Reaction Time (ms)', fontweight='bold')
ax3.set_title('Average Reaction Time per Session', fontweight='bold', fontsize=13, pad=15)
ax3.grid(True, alpha=0.3, linestyle='--', axis='y')
ax3.set_xticks(session_numbers)

# Add value labels on bars
for session, avg in zip(session_numbers, avg_reaction_per_session):
    ax3.text(session, avg, f'{avg:.0f}ms', ha='center', va='bottom', 
             fontsize=10, fontweight='bold')

# Add trend line
z = np.polyfit(session_numbers, avg_reaction_per_session, 1)
p = np.poly1d(z)
ax3.plot(session_numbers, p(session_numbers), 'r--', linewidth=2, alpha=0.7, label='Improvement Trend')
ax3.legend()

# Subplot 2: Fatigue drop per session
fatigue_drops = [game[0] - game[-1] for game in fatigue_trends_all]

ax4.bar(session_numbers, fatigue_drops, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)
ax4.set_xlabel('Session Number', fontweight='bold')
ax4.set_ylabel('Fatigue Drop (%)', fontweight='bold')
ax4.set_title('Fatigue Reduction per Session (Lower is Better)', fontweight='bold', fontsize=13, pad=15)
ax4.grid(True, alpha=0.3, linestyle='--', axis='y')
ax4.set_xticks(session_numbers)

# Add value labels on bars
for session, drop in zip(session_numbers, fatigue_drops):
    ax4.text(session, drop, f'{drop:.1f}%', ha='center', va='bottom', 
             fontsize=10, fontweight='bold')

# Invert y-axis for better visualization (lower drop = higher bar)
# ax4.invert_yaxis()

plt.tight_layout()
plt.savefig('session_comparison_chart.png', dpi=300, bbox_inches='tight')
print("Session comparison chart saved as 'session_comparison_chart.png'")
plt.show()

print("\n✅ All visualizations generated successfully!")

