import time
from app import AIRacingApp
from car_racing import (
    bfs,
    dfs,
    ucs,
    greedy,
    astar,
    Telemetry,
    RacingAgent
)

class RacingSystem:

    def __init__(self):

        self.app = AIRacingApp()

        self.telemetry = Telemetry()

        self.agent = RacingAgent()

        self.current_algorithm = "BFS"

        self.track_layout = "Concentric Lanes"

        self.weather = "Clear"

        self.lap = 1

        self.total_laps = 3

    def display_header(self):

        print("\n")
        print("=" * 70)
        print("           AI BASED AUTONOMOUS CAR RACING SYSTEM")
        print("=" * 70)

    def display_race_overview(self):

        print("\nRACE OVERVIEW")
        print("-" * 40)

        print(f"Track Layout    : {self.track_layout}")
        print(f"Weather         : {self.weather}")
        print(f"Current Lap     : {self.lap}/{self.total_laps}")
        print(f"Algorithm       : {self.current_algorithm}")

    def display_live_metrics(self):

        metrics = self.telemetry.get_metrics()

        print("\nLIVE METRICS")
        print("-" * 40)

        for key, value in metrics.items():
            print(f"{key:<20} : {value}")

    def display_speed_comparison(self):

        print("\nSPEED COMPARISON")
        print("-" * 40)

        cars = {
            "Car 1": 180,
            "Car 2": 170,
            "Car 3": 165,
            "Car 4": 160
        }

        for car, speed in cars.items():
            print(f"{car:<10} : {speed} km/h")

    def run_algorithm(self):

        print("\nPATHFINDING EXECUTION")
        print("-" * 40)

        start = "Start"
        goal = "Finish"

        if self.current_algorithm == "BFS":
            path = bfs(start, goal)
            print("Algorithm Used : BFS")

        elif self.current_algorithm == "DFS":
            path = dfs(start, goal)
            print("Algorithm Used : DFS")

        elif self.current_algorithm == "UCS":
            path, cost = ucs(start, goal)
            print("Algorithm Used : UCS")
            print("Path Cost      :", cost)

        elif self.current_algorithm == "GREEDY":
            path = greedy(start, goal)
            print("Algorithm Used : Greedy")

        else:
            path = astar(start, goal)
            print("Algorithm Used : A*")

        print("Optimal Path :", path)

    def simulate_race(self):

        print("\nRACE SIMULATION")
        print("-" * 40)

        progress = [
            "Race Started",
            "Accelerating",
            "Finding Path",
            "Avoiding Obstacle",
            "Overtaking Opponent",
            "Entering Final Lap",
            "Approaching Finish Line",
            "Race Completed"
        ]

        for step in progress:

            print(step)

            time.sleep(0.5)

    def display_statistics(self):

        print("\nPATHFINDING STATISTICS")
        print("-" * 40)

        print("Nodes Explored : 190")
        print("Path Cost      : 0")
        print("Recalculations : 0")
        print("Algorithm Time : 0.73 ms")
        print("Heuristic      : N/A")

    def execute(self):

        self.display_header()

        self.app.show_dashboard()

        self.display_race_overview()

        self.display_live_metrics()

        self.display_speed_comparison()

        self.run_algorithm()

        self.simulate_race()

        self.display_statistics()

        print("\nAI DECISION ENGINE")

        self.agent.run()

        print("\n")
        print("=" * 70)
        print("      AUTONOMOUS RACE COMPLETED SUCCESSFULLY")
        print("=" * 70)


if __name__ == "__main__":

    system = RacingSystem()

    system.execute()