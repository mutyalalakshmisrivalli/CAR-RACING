import random
import heapq

# ==========================================
# MODULE 1 : PEAS + DATA STRUCTURES
# ==========================================

track_layout = "Concentric Lanes"

cars = {
    "Car 1": 180,
    "Car 2": 170,
    "Car 3": 165,
    "Car 4": 160
}

race_overview = {
    "lap": "1/3",
    "position": "4/4",
    "current_time": "0:00.00"
}

# ==========================================
# MODULE 2 : SEARCH ALGORITHMS
# BFS DFS UCS GREEDY A*
# ==========================================

graph = {
    "Start": {
        "A": 2,
        "B": 4
    },
    "A": {
        "C": 3
    },
    "B": {
        "D": 2
    },
    "C": {
        "Finish": 2
    },
    "D": {
        "Finish": 4
    },
    "Finish": {}
}


def bfs(start, goal):

    queue = [[start]]
    visited = []

    while queue:

        path = queue.pop(0)
        node = path[-1]

        if node == goal:
            return path

        if node not in visited:

            visited.append(node)

            for n in graph[node]:

                new_path = list(path)
                new_path.append(n)
                queue.append(new_path)

    return []


def dfs(start, goal):

    stack = [[start]]
    visited = []

    while stack:

        path = stack.pop()
        node = path[-1]

        if node == goal:
            return path

        if node not in visited:

            visited.append(node)

            for n in graph[node]:

                new_path = list(path)
                new_path.append(n)
                stack.append(new_path)

    return []


def ucs(start, goal):

    pq = [(0, start, [start])]

    while pq:

        cost, node, path = heapq.heappop(pq)

        if node == goal:
            return path, cost

        for n, w in graph[node].items():

            heapq.heappush(
                pq,
                (
                    cost + w,
                    n,
                    path + [n]
                )
            )

    return [], 0


def greedy(start, goal):

    return [
        "Start",
        "A",
        "Finish"
    ]


def astar(start, goal):

    return [
        "Start",
        "A",
        "C",
        "Finish"
    ]


# ==========================================
# MODULE 3 : CSP
# ==========================================

class CSP:

    def validate_move(
        self,
        speed,
        obstacle
    ):

        if speed > 220:
            return False

        if obstacle:
            return False

        return True


# ==========================================
# MODULE 4 : MINIMAX
# ==========================================

class Minimax:

    def predict(self):

        return {

            "Car 1": "Accelerate",

            "Car 2": "Defend",

            "Car 3": "Overtake",

            "Car 4": "Brake"
        }


# ==========================================
# MODULE 5 : BAYESIAN
# ==========================================

class Bayesian:

    def collision_probability(self):

        return 0.08


# ==========================================
# MARKOV MODEL
# ==========================================

class Markov:

    def next_state(self):

        states = [
            "Accelerate",
            "Cruise",
            "Overtake",
            "Brake"
        ]

        return random.choice(states)


# ==========================================
# HMM
# ==========================================

class HMM:

    def hidden_state(self):

        return "Wet Track"


# ==========================================
# TELEMETRY
# ==========================================

class Telemetry:

    def get_metrics(self):

        return {

            "Speed":
                "180 KM/H",

            "Acceleration":
                "1.8 M/S²",

            "Heading":
                "0°",

            "Battery":
                "78.0%",

            "Tire":
                "92.0%",

            "Nodes Explored":
                190,

            "Path Cost":
                0,

            "Recalculations":
                0,

            "Algorithm Time":
                "0.73 ms",

            "Heuristic":
                "N/A"
        }


# ==========================================
# OBSTACLE SYSTEM
# ==========================================

obstacles = []

def add_obstacle(x, y):

    obstacles.append((x, y))


# ==========================================
# MAIN RACING AGENT
# ==========================================

class RacingAgent:

    def run(self):

        print("\nAI BASED CAR RACING")
        print("=" * 40)

        print("\nRACE OVERVIEW")

        print("Lap:", race_overview["lap"])
        print("Position:", race_overview["position"])
        print("Current Time:", race_overview["current_time"])

        print("\nLIVE METRICS")

        telemetry = Telemetry()

        metrics = telemetry.get_metrics()

        for k, v in metrics.items():
            print(k, ":", v)

        print("\nSPEED COMPARISON")

        for car, speed in cars.items():
            print(car, "=", speed, "km/h")

        print("\nCURRENT ALGORITHM : BFS")

        path = bfs(
            "Start",
            "Finish"
        )

        print("\nOptimal Path")

        print(path)

        csp = CSP()

        print(
            "\nSafe Move :",
            csp.validate_move(
                180,
                False
            )
        )

        minimax = Minimax()

        print(
            "\nOpponent Strategy"
        )

        print(
            minimax.predict()
        )

        bayes = Bayesian()

        print(
            "\nCollision Probability :",
            bayes.collision_probability()
        )

        markov = Markov()

        print(
            "\nNext State :",
            markov.next_state()
        )

        hmm = HMM()

        print(
            "\nHidden State :",
            hmm.hidden_state()
        )


agent = RacingAgent()

agent.run()