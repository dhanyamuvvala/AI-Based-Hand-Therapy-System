"""
Hand Car Therapy Game - Performance Visualization
Generates therapist-friendly graphs for patient progress analysis
"""

import matplotlib.pyplot as plt
import numpy as np
from typing import List
import matplotlib.patches as mpatches

# =========================
# DATA STRUCTURE (Last 5 Sessions)
# =========================

# Per-session arrays - these will be updated after each game session
reaction_times_all = [
    [120, 115, 130, 108, 125, 135, 140, 132, 128, 118],  # Session 1
    [118, 112, 128, 105, 120, 130, 135, 128, 125, 115],  # Session 2
    [115, 110, 125, 102, 118, 128, 132, 125, 122, 112],  # Session 3
    [112, 108, 122, 100, 115, 125, 130, 122, 120, 110],  # Session 4
    [110, 105, 120, 98, 112, 122, 128, 120, 118, 108],   # Session 5 (latest)
]

path_stability_all = [
    [2.5, 2.8, 3.1, 2.3, 2.9, 3.3, 3.5, 2.7, 2.6, 2.4],  # Session 1
    [2.4, 2.6, 3.0, 2.2, 2.8, 3.2, 3.4, 2.6, 2.5, 2.3],  # Session 2
    [2.3, 2.5, 2.9, 2.1, 2.7, 3.1, 3.3, 2.5, 2.4, 2.2],  # Session 3
    [2.2, 2.4, 2.8, 2.0, 2.6, 3.0, 3.2, 2.4, 2.3, 2.1],  # Session 4
    [2.1, 2.3, 2.7, 1.9, 2.5, 2.9, 3.1, 2.3, 2.2, 2.0],  # Session 5 (latest)
]

accuracy_all = [85, 87, 90, 92, 94]  # Percentage of coins collected per session
collisions_all = [8, 7, 5, 4, 3]      # Number of collisions per session
fatigue_trends_all = [
    [95, 94, 93, 92, 91, 90, 89, 88, 87, 86],  # Session 1
    [96, 95, 94, 93, 92, 91, 90, 89, 88, 87],  # Session 2
    [97, 96, 95, 94, 93, 92, 91, 90, 89, 88],  # Session 3
    [98, 97, 96, 95, 94, 93, 92, 91, 90, 89],  # Session 4
    [99, 98, 97, 96, 95, 94, 93, 92, 91, 90],  # Session 5 (latest)
]

# =========================
# HELPER FUNCTIONS
# =========================

def calculate_average_reaction_time(session_data: List[float]) -> float:
    """Calculate average reaction time for a session"""
    return np.mean(session_data)

def calculate_path_stability(session_data: List[float]) -> float:
    """Calculate average path deviation (lower is better)"""
    return np.mean(session_data)

# =========================
# GRAPH 1: Reaction Time Trend
# =========================

def plot_reaction_time_trend():
    """Line graph showing average reaction time improvement over sessions"""
    avg_reaction_times = [calculate_average_reaction_time(session) 
                         for session in reaction_times_all]
    
    plt.figure(figsize=(10, 6))
    plt.plot(range(1, 6), avg_reaction_times, marker='o', linewidth=2.5, 
             markersize=10, color='#3498db', label='Average Reaction Time')
    
    # Add trendline
    z = np.polyfit(range(1, 6), avg_reaction_times, 1)
    p = np.poly1d(z)
    plt.plot(range(1, 6), p(range(1, 6)), "--", color='#e74c3c', 
             linewidth=2, label=f'Trend: {z[0]:.1f}ms/session', alpha=0.7)
    
    plt.title('Reaction Time Trend Across Sessions', fontsize=16, fontweight='bold', pad=20)
    plt.xlabel('Session Number', fontsize=12, fontweight='bold')
    plt.ylabel('Average Reaction Time (ms)', fontsize=12, fontweight='bold')
    plt.grid(True, alpha=0.3, linestyle='--')
    plt.legend(loc='best', fontsize=10)
    plt.xticks(range(1, 6))
    plt.tight_layout()
    
    # Add improvement indicator
    if avg_reaction_times[-1] < avg_reaction_times[0]:
        improvement = ((avg_reaction_times[0] - avg_reaction_times[-1]) / avg_reaction_times[0]) * 100
        plt.text(0.02, 0.98, f'Improvement: {improvement:.1f}%', 
                transform=plt.gca().transAxes, fontsize=11, fontweight='bold',
                bbox=dict(boxstyle='round', facecolor='lightgreen', alpha=0.5),
                verticalalignment='top')
    
    plt.savefig('hand_car_reaction_time_trend.png', dpi=300, bbox_inches='tight')
    print("Saved: hand_car_reaction_time_trend.png")
    plt.close()

# =========================
# GRAPH 2: Accuracy vs Collisions
# =========================

def plot_accuracy_vs_collisions():
    """Dual bar chart showing accuracy (left) and collisions (right) per session"""
    fig, ax1 = plt.subplots(figsize=(10, 6))
    
    x = np.arange(1, 6)
    width = 0.35
    
    # Left axis - Accuracy
    bars1 = ax1.bar(x - width/2, accuracy_all, width, label='Accuracy (%)', 
                    color='#2ecc71', alpha=0.8)
    ax1.set_ylabel('Accuracy (%)', fontsize=12, fontweight='bold', color='#2ecc71')
    ax1.set_ylim([80, 100])
    ax1.tick_params(axis='y', labelcolor='#2ecc71')
    ax1.set_xticks(x)
    ax1.set_xticklabels([f'Session {i}' for i in range(1, 6)])
    
    # Right axis - Collisions
    ax2 = ax1.twinx()
    bars2 = ax2.bar(x + width/2, collisions_all, width, label='Collisions', 
                    color='#e74c3c', alpha=0.8)
    ax2.set_ylabel('Collisions', fontsize=12, fontweight='bold', color='#e74c3c')
    ax2.tick_params(axis='y', labelcolor='#e74c3c')
    
    # Add value labels on bars
    for bars in [bars1, bars2]:
        for bar in bars:
            height = bar.get_height()
            ax1.text(bar.get_x() + bar.get_width()/2., height,
                    f'{int(height)}', ha='center', va='bottom', fontsize=9, fontweight='bold')
    
    plt.title('Accuracy vs Collisions Over Sessions', fontsize=16, fontweight='bold', pad=20)
    ax1.grid(True, alpha=0.3, linestyle='--', axis='y')
    
    # Combine legends
    lines1, labels1 = ax1.get_legend_handles_labels()
    lines2, labels2 = ax2.get_legend_handles_labels()
    ax1.legend(lines1 + lines2, labels1 + labels2, loc='upper right', fontsize=10)
    
    plt.tight_layout()
    plt.savefig('hand_car_accuracy_collisions.png', dpi=300, bbox_inches='tight')
    print("Saved: hand_car_accuracy_collisions.png")
    plt.close()

# =========================
# GRAPH 3: Path Stability (Latest Session)
# =========================

def plot_path_stability():
    """Line plot showing path deviation during latest session"""
    latest_session = path_stability_all[-1]  # Most recent session
    
    plt.figure(figsize=(10, 6))
    plt.plot(range(1, len(latest_session) + 1), latest_session, 
             marker='o', linewidth=2, markersize=8, color='#9b59b6', 
             label='Path Deviation')
    
    # Add moving average
    if len(latest_session) >= 3:
        moving_avg = np.convolve(latest_session, np.ones(3)/3, mode='valid')
        moving_avg_x = range(2, len(moving_avg) + 2)
        plt.plot(moving_avg_x, moving_avg, '--', color='#e67e22', 
                linewidth=2.5, label='Smoothing Trend', alpha=0.7)
    
    # Highlight best and worst periods
    min_idx = np.argmin(latest_session)
    max_idx = np.argmax(latest_session)
    plt.scatter(min_idx + 1, latest_session[min_idx], s=200, color='green', 
               marker='*', zorder=5, label='Best Control')
    plt.scatter(max_idx + 1, latest_session[max_idx], s=200, color='red', 
               marker='*', zorder=5, label='Needs Improvement')
    
    plt.title('Path Stability Analysis - Latest Session', fontsize=16, fontweight='bold', pad=20)
    plt.xlabel('Time Index', fontsize=12, fontweight='bold')
    plt.ylabel('Deviation from Center Path (pixels)', fontsize=12, fontweight='bold')
    plt.grid(True, alpha=0.3, linestyle='--')
    plt.legend(loc='best', fontsize=10)
    
    # Add stats
    avg_deviation = np.mean(latest_session)
    std_deviation = np.std(latest_session)
    plt.text(0.02, 0.98, f'Avg: {avg_deviation:.2f}px\nStd: {std_deviation:.2f}px', 
            transform=plt.gca().transAxes, fontsize=10, fontweight='bold',
            bbox=dict(boxstyle='round', facecolor='wheat', alpha=0.8),
            verticalalignment='top')
    
    plt.tight_layout()
    plt.savefig('hand_car_path_stability.png', dpi=300, bbox_inches='tight')
    print("Saved: hand_car_path_stability.png")
    plt.close()

# =========================
# BONUS: Combined Dashboard
# =========================

def plot_combined_dashboard():
    """Create a comprehensive dashboard with all metrics"""
    fig, axes = plt.subplots(2, 2, figsize=(14, 10))
    fig.suptitle('Hand Car Therapy - Complete Performance Dashboard', 
                 fontsize=18, fontweight='bold', y=0.98)
    
    # 1. Reaction Time Trend
    avg_reaction_times = [calculate_average_reaction_time(session) 
                         for session in reaction_times_all]
    axes[0, 0].plot(range(1, 6), avg_reaction_times, marker='o', 
                   linewidth=2, markersize=8, color='#3498db')
    axes[0, 0].set_title('Reaction Time Trend', fontsize=12, fontweight='bold')
    axes[0, 0].set_xlabel('Session')
    axes[0, 0].set_ylabel('Avg Time (ms)')
    axes[0, 0].grid(True, alpha=0.3)
    axes[0, 0].set_xticks(range(1, 6))
    
    # 2. Accuracy & Collisions
    x = np.arange(1, 6)
    ax2 = axes[0, 1].twinx()
    bars1 = axes[0, 1].bar(x, accuracy_all, color='#2ecc71', alpha=0.7)
    bars2 = ax2.bar(x, collisions_all, color='#e74c3c', alpha=0.7, width=0.5)
    axes[0, 1].set_title('Accuracy & Collisions', fontsize=12, fontweight='bold')
    axes[0, 1].set_xlabel('Session')
    axes[0, 1].set_ylabel('Accuracy (%)', color='#2ecc71')
    ax2.set_ylabel('Collisions', color='#e74c3c')
    axes[0, 1].set_xticks(x)
    axes[0, 1].set_xticklabels([f'{i}' for i in range(1, 6)])
    
    # 3. Path Stability (latest session)
    latest_path = path_stability_all[-1]
    axes[1, 0].plot(latest_path, marker='o', linewidth=2, markersize=6, color='#9b59b6')
    axes[1, 0].set_title('Path Stability - Latest Session', fontsize=12, fontweight='bold')
    axes[1, 0].set_xlabel('Time Index')
    axes[1, 0].set_ylabel('Deviation (px)')
    axes[1, 0].grid(True, alpha=0.3)
    
    # 4. Fatigue Trends
    latest_fatigue = fatigue_trends_all[-1]
    axes[1, 1].plot(latest_fatigue, marker='o', linewidth=2, markersize=6, color='#e67e22')
    axes[1, 1].set_title('Endurance - Latest Session', fontsize=12, fontweight='bold')
    axes[1, 1].set_xlabel('Time Index')
    axes[1, 1].set_ylabel('Performance (%)')
    axes[1, 1].grid(True, alpha=0.3)
    
    plt.tight_layout(rect=[0, 0, 1, 0.96])
    plt.savefig('hand_car_dashboard.png', dpi=300, bbox_inches='tight')
    print("Saved: hand_car_dashboard.png")
    plt.close()

# =========================
# MAIN EXECUTION
# =========================

if __name__ == "__main__":
    print("\nGenerating Hand Car Therapy Visualizations...\n")
    
    plot_reaction_time_trend()
    plot_accuracy_vs_collisions()
    plot_path_stability()
    plot_combined_dashboard()
    
    print("\nAll visualizations generated successfully!")
    print("\nFiles created:")
    print("   - hand_car_reaction_time_trend.png")
    print("   - hand_car_accuracy_collisions.png")
    print("   - hand_car_path_stability.png")
    print("   - hand_car_dashboard.png")
    print("\nTo update data after a new game session:")
    print("   1. Add new arrays to each list")
    print("   2. Run this script again to regenerate graphs")
    print("\n")

