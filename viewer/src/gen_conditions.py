"""Builds conditions.json: for each asset, the recorded condition of its IFC elements (tag, material, rating, defect,
recommended action, priority, estimated cost). The maintenance module reads it to list repair needs and plan visits."""
import glob, json, os, sys
import ifcopenshell

KEYS = {"Materiau": "m", "NoteEtat": "nt", "Desordre": "d", "ActionRecommandee": "a", "PrioriteEntretien": "pr"}


def props(e):
    out = {}
    for r in e.IsDefinedBy:
        if r.is_a("IfcRelDefinesByProperties") and r.RelatingPropertyDefinition.is_a("IfcPropertySet"):
            for p in r.RelatingPropertyDefinition.HasProperties:
                if p.is_a("IfcPropertySingleValue") and p.NominalValue is not None:
                    out[p.Name] = p.NominalValue.wrappedValue
    return out


def main(models_dir, out):
    res = {}
    for fn in sorted(glob.glob(os.path.join(models_dir, "*.ifc"))):
        code = os.path.basename(fn)[:-4]
        f = ifcopenshell.open(fn)
        els = []
        for e in f.by_type("IfcElement"):
            if not (e.Tag or "").startswith(code + "-"):
                continue
            p = props(e)
            row = {"c": e.Tag}
            for k, s in KEYS.items():
                if k in p:
                    row[s] = p[k]
            row["k"] = next((v for k, v in p.items() if k.startswith("CoutEstime")), 0)
            els.append(row)
        res[code] = sorted(els, key=lambda r: r["c"])
    json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    return res


if __name__ == "__main__":
    r = main(sys.argv[1], sys.argv[2])
    print(sum(len(v) for v in r.values()), "elements;", sum(1 for v in r.values() for e in v if e.get("nt", 0) >= 3), "needing repair")
