# app.py

from car_racing import RacingAgent


class AIRacingApp:

    def __init__(self):

        self.project_name = "AI Based Car Racing"

        self.algorithm = "BFS"

    def show_dashboard(self):

        print("\n")
        print("=" * 60)
        print("AI BASED CAR RACING")
        print("=" * 60)

        print("\nALGORITHM CONTROL")
        print("------------------")
        print("Selected Algorithm :", self.algorithm)

        print("\nSIMULATION CONTROL")
        print("------------------")
        print("Track Layout : Concentric Lanes")
        print("Music : ON")
        print("Obstacle System : Enabled")

        print("\nRACE OVERVIEW")
        print("------------------")
        print("Lap : 1 / 3")
        print("Position : 4 / 4")
        print("Current Time : 0:00.00")

    def run(self):

        self.show_dashboard()

        agent = RacingAgent()

        agent.run()

        print("\n")
        print("=" * 60)
        print("RACE FINISHED")
        print("=" * 60)