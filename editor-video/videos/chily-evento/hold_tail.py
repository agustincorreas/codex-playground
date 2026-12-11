# The event video ends on the applause, not on the last word: the picture keeps running to the end of the spliced footage.
import json, sys
p = sys.argv[1]; P = json.load(open(p))
end = sum(s["out"] - s["in"] for s in P["segments"])
P["freeze"]["at"] = round(end - 0.04, 4); P["duration"] = round(end - 0.01, 4)
json.dump(P, open(p, "w"), ensure_ascii=False, indent=1); print("duration", P["duration"])
