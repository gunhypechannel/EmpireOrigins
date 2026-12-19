"""v171 FRIENDS AND DAILY GIFTS (friends.js): requests, a list of up to 50, one gift a day to each friend, claim gifts;
AI tribes answer in single-player; Add friend / Send a gift on profile cards. From UDF's friends and alliance gifts."""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "build")); from eo import *
version(171)
inject("friends.js", "v171 friends and daily gifts")
save()
