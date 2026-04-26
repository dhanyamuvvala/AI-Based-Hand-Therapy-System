import matplotlib.pyplot as plt
import numpy as np
from matplotlib import style
import seaborn as sns

# Set clean, therapist-friendly style
sns.set_style("whitegrid")
plt.rcParams['figure.figsize'] = (14, 10)
plt.rcParams['font.size'] = 11
plt.rcParams['font.family'] = 'Arial'

# Dummy data for the last 5 game sessions
reaction_time_avg_per_game = [280, 250, 220, 195, 175]  # in milliseconds
fatigue_index_per_game = [2.5, 2.1, 1.8, 1.5, 1.2]    # lower is better (less fatigue)
accuracy_per_game = [68, 72, 75, 78, 82]  # in percentage

# Additional data for accuracy graph (first 5 games)
initial_games_accuracy = [60, 65, 68, 72, 75]  # First 5 individual games
all_game_sessions = list(range(1, len(initial_games_accuracy) + 1))

# Create figure with 3 subplots
fig = plt.figure(figsize=(15, 10))
fig.suptitle('Hand Therapy Progress Analysis - Fruit Ninja Game', 
             fontsize=16, fontweight='bold', y=0.995)

# ==========================
# GRAPH A: Reaction Time Trend
# ==========================
ax1 = plt.subplot(2, 2, 1)
games = list(range(1, len(reaction_time_avg_per_game) + 1))

# Plot line graph
ax1.plot(games, reaction_time_avg_per_game, marker='o', linewidth=2.5, 
         markersize=8, color='#2E86AB', label='Reaction Time')

# Add trendline
z = np.polyfit(games, reaction_time_avg_per_game, 1)
p = np.poly1d(z)
ax1.plot(games, p(games), '--', color='#A23B72', linewidth=2, alpha=0.7, label='Trend')

# Customize
ax1.set_xlabel('Game Session (Last 5)', fontweight='bold')
ax1.set_ylabel('Average Reaction Time (ms)', fontweight='bold')
ax1.set_title('A. Reaction Time Trend - Reflex Speed Improvement', 
              fontsize=13, fontweight='bold', pad=15)
ax1.grid(True, alpha=0.3, linestyle='--')
ax1.legend(loc='upper right', frameon=True, fancybox=True, shadow=True)
ax1.set_xticks(games)

# Add value labels on points
for i, (game, time) in enumerate(zip(games, reaction_time_avg_per_game)):
    ax1.annotate(f'{time}ms', (game, time), textcoords="offset points", 
                 xytext=(0, 10), ha='center', fontsize=9)

# ==========================
# GRAPH B: Fatigue Trend
# ==========================
ax2 = plt.subplot(2, 2, 2)
games = list(range(1, len(fatigue_index_per_game) + 1))

# Plot line graph
ax2.plot(games, fatigue_index_per_game, marker='s', linewidth=2.5, 
         markersize=8, color='#F18F01', label='Fatigue Index')

# Add trendline
z = np.polyfit(games, fatigue_index_per_game, 1)
p = np.poly1d(z)
ax2.plot(games, p(games), '--', color='#C73E1D', linewidth=2, alpha=0.7, label='Trend')

# Customize
ax2.set_xlabel('Game Session (Last 5)', fontweight='bold')
ax2.set_ylabel('Fatigue Index', fontweight='bold')
ax2.set_title('B. Fatigue Trend - Endurance Improvement', 
              fontsize=13, fontweight='bold', pad=15)
ax2.grid(True, alpha=0.3, linestyle='--')
ax2.legend(loc='upper right', frameon=True, fancybox=True, shadow=True)
ax2.set_xticks(games)

# Add value labels on points
for i, (game, fatigue) in enumerate(zip(games, fatigue_index_per_game)):
    ax2.annotate(f'{fatigue:.1f}', (game, fatigue), textcoords="offset points", 
                 xytext=(0, 10), ha='center', fontsize=9)

# Invert y-axis to show improvement (lower fatigue = higher on graph)
# ax2.invert_yaxis()

# ==========================
# GRAPH C: Accuracy Improvement Over Time (Special Logic)
# ==========================
ax3 = plt.subplot(2, 2, (3, 4))

# Determine if we have more than 5 games
num_games = len(accuracy_per_game)

if num_games >= 5:
    # Calculate average of last 5 games for current display
    avg_last_5 = sum(accuracy_per_game) / len(accuracy_per_game)
    
    # For visualization: show first 5 individual games, then avg of last 5
    x_labels = ['Game 1', 'Game 2', 'Game 3', 'Game 4', 'Game 5', 'Avg of Last 5']
    x_positions = [1, 2, 3, 4, 5, 6]
    y_values = initial_games_accuracy + [avg_last_5]
    
    # Color coding: green for improvement
    colors = ['#E63946'] * 5 + ['#2A9D8F']  # Red for early games, green for avg
else:
    # Less than 5 games, just plot individually
    x_labels = [f'Game {i+1}' for i in range(num_games)]
    x_positions = list(range(1, num_games + 1))
    y_values = accuracy_per_game
    colors = ['#E63946'] * len(x_labels)

# Create bar chart
bars = ax3.bar(x_positions, y_values, color=colors, alpha=0.8, edgecolor='black', linewidth=1.5)

# Add value labels on bars
for i, (bar, value) in enumerate(zip(bars, y_values)):
    height = bar.get_height()
    ax3.text(bar.get_x() + bar.get_width()/2., height,
             f'{value:.0f}%',
             ha='center', va='bottom', fontsize=10, fontweight='bold')

# Customize
ax3.set_xlabel('Session', fontweight='bold')
ax3.set_ylabel('Accuracy (%)', fontweight='bold')
ax3.set_title('C. Accuracy Improvement Over Time', 
              fontsize=13, fontweight='bold', pad=15)
ax3.set_xticks(x_positions)
ax3.set_xticklabels(x_labels, rotation=45, ha='right')
ax3.set_ylim([0, 100])
ax3.grid(True, alpha=0.3, linestyle='--', axis='y')

# Add horizontal line for 70% threshold
ax3.axhline(y=70, color='orange', linestyle='--', linewidth=1.5, alpha=0.7, label='70% Target')
ax3.axhline(y=80, color='green', linestyle='--', linewidth=1.5, alpha=0.7, label='80% Target')
ax3.legend(loc='upper left', frameon=True, fancybox=True, shadow=True)

# Adjust layout to prevent overlap
plt.tight_layout(rect=[0, 0.03, 1, 0.97])

# Save the figure
plt.savefig('hand_therapy_progress.png', dpi=300, bbox_inches='tight')
print("Graph saved as 'hand_therapy_progress.png'")

# Display the plot
plt.show()

# ==========================
# SUMMARY STATISTICS
# ==========================
print("\n" + "="*50)
print("HAND THERAPY PROGRESS SUMMARY")
print("="*50)
print(f"\nReaction Time Improvement:")
print(f"  First game: {reaction_time_avg_per_game[0]}ms")
print(f"  Latest game: {reaction_time_avg_per_game[-1]}ms")
print(f"  Improvement: {reaction_time_avg_per_game[0] - reaction_time_avg_per_game[-1]}ms ({((reaction_time_avg_per_game[0] - reaction_time_avg_per_game[-1]) / reaction_time_avg_per_game[0] * 100):.1f}%)")

print(f"\nFatigue Reduction:")
print(f"  First game: {fatigue_index_per_game[0]}")
print(f"  Latest game: {fatigue_index_per_game[-1]}")
print(f"  Reduction: {fatigue_index_per_game[0] - fatigue_index_per_game[-1]} ({((fatigue_index_per_game[0] - fatigue_index_per_game[-1]) / fatigue_index_per_game[0] * 100):.1f}%)")

print(f"\nAccuracy Improvement:")
print(f"  First game: {accuracy_per_game[0]}%")
print(f"  Latest game: {accuracy_per_game[-1]}%")
print(f"  Improvement: {accuracy_per_game[-1] - accuracy_per_game[0]}%")

print("\n" + "="*50)

# ==========================
# FUNCTION TO UPDATE AFTER EACH GAME
# ==========================
def update_game_data(new_reaction_time, new_fatigue_index, new_accuracy):
    """
    Call this function after each game to update the arrays.
    Maintains only the last 5 games.
    
    Args:
        new_reaction_time: Average reaction time in ms for the new game
        new_fatigue_index: Fatigue index for the new game
        new_accuracy: Accuracy percentage for the new game
    """
    global reaction_time_avg_per_game, fatigue_index_per_game, accuracy_per_game
    
    # Add new data
    reaction_time_avg_per_game.append(new_reaction_time)
    fatigue_index_per_game.append(new_fatigue_index)
    accuracy_per_game.append(new_accuracy)
    
    # Keep only last 5 games
    if len(reaction_time_avg_per_game) > 5:
        reaction_time_avg_per_game = reaction_time_avg_per_game[-5:]
    if len(fatigue_index_per_game) > 5:
        fatigue_index_per_game = fatigue_index_per_game[-5:]
    if len(accuracy_per_game) > 5:
        accuracy_per_game = accuracy_per_game[-5:]
    
    print(f"\nGame data updated!")
    print(f"Reaction Time (avg of last 5): {np.mean(reaction_time_avg_per_game):.1f}ms")
    print(f"Fatigue Index (avg of last 5): {np.mean(fatigue_index_per_game):.1f}")
    print(f"Accuracy (avg of last 5): {np.mean(accuracy_per_game):.1f}%")

# Example usage:
# update_game_data(170, 1.1, 84)
# Then re-run the visualization code

