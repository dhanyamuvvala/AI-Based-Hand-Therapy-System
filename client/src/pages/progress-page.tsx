import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from "recharts";
import { TrendingUp, Award, Target, ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorState } from "@/components/ui/error-state";
import type { ProgressRecord } from "@shared/schema";
import { useEffect, useState } from "react";

export default function ProgressPage() {
  const { data: progressRecords = [], isLoading, error, refetch } = useQuery<ProgressRecord[]>({
    queryKey: ["/api/progress"],
  });

  // Store all games history (last 5 games)
  const [gamesHistory, setGamesHistory] = useState<Array<any>>([]);
  const [currentGameIndex, setCurrentGameIndex] = useState(4); // 4 = most recent, 0 = oldest
  
  // Get latest game data from localStorage
  const [reactionTimeData, setReactionTimeData] = useState<Array<{fruit: number, time: number}>>([]);
  const [accuracyData, setAccuracyData] = useState<Array<{session: string | number, accuracy: number}>>([]);
  const [fatigueData, setFatigueData] = useState<Array<{index: number, accuracy: number}>>([]);
  
  // Hand Car Game specific data
  const [handCarData, setHandCarData] = useState<Array<{session: string | number, accuracy: number, collisions: number}>>([]);
  const [handCarControlData, setHandCarControlData] = useState<Array<{index: number, deviation: number}>>([]);
  const [handCarGamesHistory, setHandCarGamesHistory] = useState<Array<any>>([]);
  const [currentHandCarGameIndex, setCurrentHandCarGameIndex] = useState<number>(0);
  
  // Current game type being displayed
  const [currentGameType, setCurrentGameType] = useState<string>("Rehab Ninja");
  
  // Active section being displayed
  const [activeSection, setActiveSection] = useState<string>("Rehab Ninja");

  // Load all games history from localStorage
  useEffect(() => {
    try {
      const allGamesData: any[] = [];
      
      // Load last 5 games from localStorage (gameData_0 is most recent)
      for (let i = 0; i < 5; i++) {
        const key = `gameData_${i}`;
        const stored = localStorage.getItem(key);
        if (stored) {
          allGamesData.push(JSON.parse(stored));
        }
      }
      
      if (allGamesData.length > 0) {
        setGamesHistory(allGamesData);
        console.log('Loaded games history:', allGamesData.length);
        
        // Determine game type from latest game
        const latest = allGamesData[0];
        if (latest.gameType) {
          setCurrentGameType(latest.gameType);
        }
      }
      
      // Show latest game data
      const latestGameData = localStorage.getItem('latestGameData');
      if (latestGameData) {
        const data = JSON.parse(latestGameData);
        console.log('Loaded latest game data:', data);
        
        // Update current display with most recent game
        if (data.reactionTimes && data.reactionTimes.length > 0) {
          setReactionTimeData(data.reactionTimes);
        }
        
        if (data.fatigueData && data.fatigueData.length > 0) {
          setFatigueData(data.fatigueData.map((f: any, idx: number) => ({
            index: idx + 1,
            accuracy: Math.round(f.accuracy)
          })));
        }
      }
      
      // Build accuracy data from game history
      if (allGamesData.length > 0) {
        buildAccuracyChart(allGamesData);
      }
      
      // Load Hand Car Game data if available
      loadHandCarGameData();
    } catch (error) {
      console.error('Error loading game data:', error);
    }
  }, [activeSection]); // Reload when switching sections
  
  const loadHandCarGameData = () => {
    // Load hand car game data from localStorage
    const handCarGames = [];
    for (let i = 0; i < 5; i++) {
      const key = `handCarGameData_${i}`;
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const data = JSON.parse(stored);
          handCarGames.push(data);
        } catch (e) {
          console.error('Error parsing hand car game data:', e);
        }
      }
    }
    
    console.log('Loaded Hand Car Game data:', handCarGames.length, 'games');
    
    if (handCarGames.length > 0) {
      setHandCarGamesHistory(handCarGames);
      
      // Build accuracy data for hand car game
      const accuracyDataForChart = handCarGames.map((game, idx) => ({
        session: `Session ${idx + 1}`,
        accuracy: game.accuracy || 0,
        collisions: game.collisions || 0,
        avgReactionTime: game.avgReactionTime || 0
      }));
      setHandCarData(accuracyDataForChart);
      
      // Show latest game data
      showHandCarGame(currentHandCarGameIndex);
    }
  };
  
  const showHandCarGame = (gameIndex: number) => {
    if (handCarGamesHistory.length > gameIndex) {
      const game = handCarGamesHistory[gameIndex];
      setCurrentHandCarGameIndex(gameIndex);
      
      // Update control/stability data from selected game
      if (game && game.deviations) {
        const controlData = game.deviations.map((dev: number, idx: number) => ({
          index: idx + 1,
          deviation: dev
        }));
        setHandCarControlData(controlData);
      }
    }
  };

  // Handle previous game navigation (move to older games)
  const showPreviousGame = () => {
    if (currentGameIndex < gamesHistory.length - 1) {
      const nextIndex = currentGameIndex + 1;
      const gameData = gamesHistory[nextIndex];
      
      if (gameData) {
        console.log(`Showing game ${nextIndex + 1}:`, gameData);
        
        if (gameData.reactionTimes && gameData.reactionTimes.length > 0) {
          setReactionTimeData(gameData.reactionTimes);
        }
        
        if (gameData.fatigueData && gameData.fatigueData.length > 0) {
          setFatigueData(gameData.fatigueData.map((f: any, idx: number) => ({
            index: idx + 1,
            accuracy: Math.round(f.accuracy)
          })));
        }
        
        setCurrentGameIndex(nextIndex);
      }
    }
  };

  // Handle show most recent game
  const showMostRecent = () => {
    if (gamesHistory.length > 0) {
      const mostRecent = gamesHistory[0];
      
      if (mostRecent.reactionTimes && mostRecent.reactionTimes.length > 0) {
        setReactionTimeData(mostRecent.reactionTimes);
      }
      
      if (mostRecent.fatigueData && mostRecent.fatigueData.length > 0) {
        setFatigueData(mostRecent.fatigueData.map((f: any, idx: number) => ({
          index: idx + 1,
          accuracy: Math.round(f.accuracy)
        })));
      }
      
      setCurrentGameIndex(0);
    }
  };

  // Can show previous game if there are more games in history
  const canShowPrevious = currentGameIndex < gamesHistory.length - 1;
  const showingOldest = currentGameIndex >= gamesHistory.length - 1;

  // Build accuracy chart with special logic
  function buildAccuracyChart(games: any[]) {
    if (!games || games.length === 0) {
      setAccuracyData([
        { session: 1, accuracy: 65 },
        { session: 2, accuracy: 72 },
      ]);
      return;
    }

    const accuracyData_new: Array<{session: string | number, accuracy: number}> = [];
    
    if (games.length <= 5) {
      // For first 5 games, show individual bars
      games.forEach((game, idx) => {
        if (game.accuracy !== undefined) {
          accuracyData_new.push({
            session: idx + 1,
            accuracy: Math.round(game.accuracy)
          });
        }
      });
    } else {
      // First, add the first 5 individual games
      for (let i = 0; i < 5; i++) {
        if (games[i] && games[i].accuracy !== undefined) {
          accuracyData_new.push({
            session: i + 1,
            accuracy: Math.round(games[i].accuracy)
          });
        }
      }
      
      // Then calculate average of last 5 for each new game
      for (let i = 5; i < games.length; i++) {
        // Calculate average of last 5 games (i-4 to i)
        const last5Games = games.slice(i - 4, i + 1);
        const avgAccuracy = last5Games.reduce((sum, g) => sum + (g.accuracy || 0), 0) / last5Games.length;
        
        accuracyData_new.push({
          session: i + 1,
          accuracy: Math.round(avgAccuracy)
        });
      }
    }
    
    setAccuracyData(accuracyData_new);
  }

  const avgReactionTime = reactionTimeData.length > 0 
    ? reactionTimeData.reduce((sum, d) => sum + d.time, 0) / reactionTimeData.length 
    : 0;

  const achievements = [
    {
      title: "Week Warrior",
      description: "Completed 5 sessions in one week",
      icon: Award,
      earned: true,
    },
    {
      title: "Consistency King",
      description: "7 day streak",
      icon: Target,
      earned: true,
    },
    {
      title: "Progress Champion",
      description: "Improved mobility by 20%",
      icon: TrendingUp,
      earned: false,
    },
  ];

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <ErrorState
          title="Failed to load progress"
          message="We couldn't load your progress data. Please try again."
          onRetry={refetch}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="page-progress">
      <div className="container mx-auto px-4 md:px-8 py-8 space-y-8">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            Your Progress
          </h1>
          <p className="text-muted-foreground">
            Track your rehabilitation journey - {currentGameType}
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-1">
            <div className="h-96 bg-card rounded-lg border border-card-border animate-pulse" />
            <div className="h-96 bg-card rounded-lg border border-card-border animate-pulse" />
            <div className="h-96 bg-card rounded-lg border border-card-border animate-pulse" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Section Navigation Tabs */}
            <div className="flex gap-4 border-b">
              <button
                onClick={() => setActiveSection("Rehab Ninja")}
                className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
                  activeSection === "Rehab Ninja"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                🍓 Rehab Ninja
              </button>
              <button
                onClick={() => setActiveSection("Hand Car Game")}
                className={`px-6 py-3 font-semibold border-b-2 transition-colors ${
                  activeSection === "Hand Car Game"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                🚗 Hand Car Game
              </button>
            </div>

            {/* Conditional Content Display */}
            {activeSection === "Rehab Ninja" && (
              <div>
                <h2 className="text-2xl font-bold mb-4">🍓 Rehab Ninja Progress</h2>
                <div className="space-y-6">
                {/* Reaction Time Graph */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center justify-between">
                      <span>Reaction Time Analysis</span>
                      <span className="text-sm font-normal text-muted-foreground">
                        Avg: {avgReactionTime.toFixed(0)}ms {gamesHistory.length > 0 && `(Game ${gamesHistory.length - currentGameIndex})`}
                      </span>
                </CardTitle>
              </CardHeader>
                  <CardContent className="relative">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={reactionTimeData}>
                    <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="fruit" label={{ value: 'Fruit Number', position: 'insideBottom', offset: -5 }} tick={{ fontSize: 12 }} />
                        <YAxis label={{ value: 'Reaction Time (ms)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} />
                    <Tooltip />
                        <Legend />
                    <Line
                      type="monotone"
                          dataKey="time"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))", r: 4 }}
                          name="Reaction Time"
                        />
                        <Line
                          type="monotone"
                          dataKey={() => avgReactionTime}
                          stroke="red"
                          strokeDasharray="5 5"
                          strokeWidth={2}
                          name="Average"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                    {/* Arrow Navigation */}
                    {gamesHistory.length > 1 && (
                      <div className="absolute bottom-4 right-4 flex gap-2">
                        {currentGameIndex > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={showMostRecent}
                            className="gap-2"
                          >
                            Most Recent
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        )}
                        {canShowPrevious && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={showPreviousGame}
                            className="gap-2"
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Older Game
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Fatigue Analysis */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Fatigue Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="relative">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={fatigueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="index" label={{ value: 'Time/Fruit Index', position: 'insideBottom', offset: -5 }} tick={{ fontSize: 12 }} />
                        <YAxis label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} domain={[60, 100]} />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="accuracy"
                          stroke="hsl(var(--chart-3))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--chart-3))", r: 4 }}
                          name="Performance"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

                {/* Accuracy Graph */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">Accuracy Improvement Over Time</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={accuracyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" label={{ value: 'Session Number', position: 'insideBottom', offset: -5 }} tick={{ fontSize: 12 }} />
                        <YAxis label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} domain={[0, 100]} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="accuracy" fill="hsl(var(--chart-1))" name="Accuracy Percentage" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
                </div>
              </div>
            )}

            {/* Hand Car Game Section */}
            {activeSection === "Hand Car Game" && (
              <div>
                <h2 className="text-2xl font-bold mb-4">🚗 Hand Car Game Progress</h2>
                
                {/* Analysis Summary Cards */}
                {handCarData.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-primary">
                          {handCarData.length} Games
                        </div>
                        <p className="text-sm text-muted-foreground">Total Sessions Played</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-green-600">
                          {Math.round(handCarData.reduce((acc, d) => acc + d.accuracy, 0) / handCarData.length)}%
                        </div>
                        <p className="text-sm text-muted-foreground">Average Accuracy</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-red-600">
                          {Math.round(handCarData.reduce((acc, d) => acc + d.collisions, 0) / handCarData.length)}
                        </div>
                        <p className="text-sm text-muted-foreground">Average Collisions</p>
                      </CardContent>
                    </Card>
                  </div>
                )}
                
                <div className="space-y-6">
                
                {/* Graph 1: Path Stability Graph - Latest Session */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl flex items-center justify-between">
                      <span>C. Path Stability Graph - Game {handCarGamesHistory.length > 0 ? handCarGamesHistory.length - currentHandCarGameIndex : 1}</span>
                      <span className="text-sm font-normal text-muted-foreground">
                        Smoother curve = better control
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="relative">
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={handCarControlData.length > 0 ? handCarControlData : [{index: 1, deviation: 0}]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="index" label={{ value: 'Time Index', position: 'insideBottom', offset: -5 }} tick={{ fontSize: 12 }} />
                        <YAxis label={{ value: 'Path Deviation (pixels)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="deviation"
                          stroke="hsl(var(--chart-1))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--chart-1))", r: 4 }}
                          name="Path Deviation"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                    {/* Arrow Navigation */}
                    {handCarGamesHistory.length > 1 && (
                      <div className="absolute bottom-4 right-4 flex gap-2">
                        {currentHandCarGameIndex < handCarGamesHistory.length - 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => showHandCarGame(currentHandCarGameIndex + 1)}
                            className="gap-2"
                          >
                            <ChevronLeft className="h-4 w-4" />
                            Older Game
                          </Button>
                        )}
                        {currentHandCarGameIndex > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => showHandCarGame(0)}
                            className="gap-2"
                          >
                            Most Recent
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Graph 2: Accuracy vs Collisions - Dual Bar Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-xl">B. Accuracy vs Collisions</CardTitle>
                    <p className="text-sm text-muted-foreground">Left = Accuracy (%), Right = Collisions</p>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={handCarData.length > 0 ? handCarData : [{session: 'Game 1', accuracy: 0, collisions: 0}]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" label={{ value: 'Session', position: 'insideBottom', offset: -5 }} tick={{ fontSize: 12 }} />
                        <YAxis yAxisId="left" label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} />
                        <YAxis yAxisId="right" orientation="right" label={{ value: 'Collisions', angle: 90 }} tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend />
                        <Bar yAxisId="left" dataKey="accuracy" fill="hsl(var(--chart-2))" name="Accuracy (%)" />
                        <Bar yAxisId="right" dataKey="collisions" fill="hsl(var(--chart-3))" name="Collisions" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Graph 3: Reaction Time Trend - Average across sessions */}
            <Card>
              <CardHeader>
                    <CardTitle className="text-xl">A. Reaction Time Trend Across Sessions</CardTitle>
                    <p className="text-sm text-muted-foreground">Lower trend indicates improvement</p>
              </CardHeader>
              <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={handCarData.length > 0 ? handCarData.map((d, idx) => ({session: `S${idx + 1}`, avgTime: d.avgReactionTime || 0})) : [{session: 'S1', avgTime: 0}]}>
                    <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="session" label={{ value: 'Session', position: 'insideBottom', offset: -5 }} tick={{ fontSize: 12 }} />
                        <YAxis label={{ value: 'Avg Reaction Time (ms)', angle: -90, position: 'insideLeft' }} tick={{ fontSize: 12 }} />
                    <Tooltip />
                        <Legend />
                    <Line
                      type="monotone"
                          dataKey="avgTime"
                          stroke="hsl(var(--primary))"
                      strokeWidth={2}
                          dot={{ fill: "hsl(var(--primary))", r: 4 }}
                          name="Avg Reaction Time"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
                
                </div>
              </div>
            )}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.map((achievement, idx) => (
                <div
                  key={idx}
                  className={`p-4 border rounded-lg ${
                    achievement.earned ? "bg-primary/5 border-primary/20" : "opacity-50"
                  }`}
                  data-testid={`achievement-${idx}`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center ${
                        achievement.earned ? "bg-primary" : "bg-muted"
                      }`}
                    >
                      <achievement.icon
                        className={`h-5 w-5 ${
                          achievement.earned ? "text-primary-foreground" : "text-muted-foreground"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{achievement.title}</h4>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{achievement.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
