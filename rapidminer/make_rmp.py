"""Generates the Altair AI Studio / RapidMiner process XML (.rmp) for VayuWatch 360.
Run: python rapidminer/make_rmp.py --team VayuWatch --csv "C:/VayuWatch360/data/raw/city_day.csv"
After import into AI Studio, set the Read CSV file path if the location differs."""
import argparse
from xml.sax.saxutils import escape

V = "10.1.000"
ops, conns = [], []


def op(cls, name, x, y, params=(), lists=(), inner=None, extra_attrs=""):
    p = "".join(f'\n        <parameter key="{k}" value="{escape(str(v), {chr(34): "&quot;"})}"/>' for k, v in params)
    for key, entries in lists:
        tag = "enumeration" if key == "partitions" else "list"
        p += f'\n        <{tag} key="{key}">' + "".join(
            f'\n          <parameter key="{escape(k)}" value="{escape(v, {chr(34): "&quot;"})}"/>' for k, v in entries) + f"\n        </{tag}>"
    body = p + (inner or "")
    ops.append(f'''
      <operator activated="true" class="{cls}" compatibility="{V}" expanded="true" height="82" name="{name}" width="90" x="{x}" y="{y}"{extra_attrs}>{body}
      </operator>''')


def c(a, ap, b, bp):
    if b == "Process":  # inner sink of the process: RapidMiner writes these without to_op
        conns.append(f'\n      <connect from_op="{a}" from_port="{ap}" to_port="{bp}"/>')
    else:
        conns.append(f'\n      <connect from_op="{a}" from_port="{ap}" to_op="{b}" to_port="{bp}"/>')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--team", default="VayuWatch")
    ap.add_argument("--csv", default="city_day.csv")
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    feats = ["City", "PM2.5", "PM10", "NO", "NO2", "NOx", "NH3", "CO", "SO2", "O3", "Benzene", "Toluene",
             "PM_Ratio", "Combustion_Index", "AQI"]

    # 1 Read
    op("read_csv", "01 Read city_day.csv", 45, 34, [("csv_file", a.csv), ("column_separators", ","), ("trim_lines", "false"),
       ("use_quotes", "true"), ("quotes_character", '"'), ("first_row_as_names", "true"), ("encoding", "UTF-8"),
       ("date_format", "yyyy-MM-dd"), ("read_not_matching_values_as_missings", "true")])
    # 1b Force pollutant columns to numbers (Read CSV guesses types from early rows, where PM10 is often blank)
    op("parse_numbers", "01b Parse Numbers", 112, 136, [("attribute_filter_type", "subset"),
       ("attributes", "PM2.5|PM10|NO|NO2|NOx|NH3|CO|SO2|O3|Benzene|Toluene|Xylene|AQI"), ("include_special_attributes", "false"),
       ("decimal_character", "."), ("grouped_digits", "false")])
    # 2 Filter cities
    op("filter_examples", "02 Filter 4 Cities", 179, 34, [("condition_class", "expression"),
       ("parameter_expression", 'City=="Delhi" || City=="Bengaluru" || City=="Mumbai" || City=="Chennai"'), ("invert_filter", "false")])
    # 3 Drop rows without target
    op("filter_examples", "03 Keep Rows With AQI", 313, 34, [("condition_class", "no_missing_attributes"),
       ("invert_filter", "false")], extra_attrs="")
    # 4 Remove duplicates
    op("remove_duplicates", "04 Remove Duplicates", 447, 34, [("attribute_filter_type", "subset"), ("attributes", "City|Date"),
       ("treat_missing_values_as_duplicates", "false")])
    # 5 Feature engineering
    op("generate_attributes", "05 Feature Engineering", 581, 34, lists=[("function_descriptions", [
        ("PM_Ratio", "[PM2.5]/([PM10]+1)"),
        ("Combustion_Index", "[NO2]/40+[CO]/1.0")])])
    # 6 Select features (removes AQI_Bucket = leakage, Date, Xylene = 100% missing in 3 cities)
    op("select_attributes", "06 Select Features (drop AQI_Bucket)", 715, 34, [("attribute_filter_type", "subset"),
       ("attributes", "|".join(feats)), ("invert_selection", "false"), ("include_special_attributes", "false")])
    # 7 Set label
    op("set_role", "07 Set Role AQI = label", 849, 34, [("attribute_name", "AQI"), ("target_role", "label")])
    # 8 City dummies
    op("nominal_to_numerical", "08 City One-Hot", 983, 34, [("attribute_filter_type", "single"), ("attribute", "City"),
       ("coding_type", "dummy coding"), ("use_comparison_groups", "false")])
    # 9 Write cleaned data
    op("write_csv", "09 Write Cleaned Dataset", 983, 187, [("csv_file", f"{a.team}_Dataset_Cleaned_RM.csv"), ("column_separator", ",")])
    # 10 Split
    op("split_data", "10 Split 80-20", 45, 340, [("sampling_type", "shuffled sampling"), ("use_local_random_seed", "true"),
       ("local_random_seed", "42")], lists=[("partitions", [("ratio", "0.8"), ("ratio", "0.2")])])
    # 11 Impute (learned on TRAIN only)
    op("replace_missing_values", "11 Impute (train stats only)", 179, 289, [("attribute_filter_type", "all"), ("default", "average")])
    op("apply_model", "11b Apply Imputation to Test", 313, 391, [])
    op("multiply", "12a Copy Train", 447, 289)
    op("multiply", "12b Copy Test", 447, 442)
    learners = [("linear_regression", "13a Linear Regression", [("feature_selection", "none"), ("eliminate_colinear_features", "true"), ("use_bias", "true"), ("ridge", "1.0E-8")]),
                ("concurrency:parallel_decision_tree", "13b Decision Tree", [("criterion", "least_square"), ("maximal_depth", "10"), ("apply_pruning", "false"), ("apply_prepruning", "true"), ("minimal_leaf_size", "5")]),
                ("concurrency:parallel_random_forest", "13c Random Forest", [("number_of_trees", "300"), ("criterion", "least_square"), ("maximal_depth", "20"), ("use_local_random_seed", "true"), ("local_random_seed", "42")]),
                ("h2o:gradient_boosted_trees", "13d Gradient Boosted Trees", [("number_of_trees", "400"), ("learning_rate", "0.05"), ("maximal_depth", "5"), ("use_local_random_seed", "true"), ("local_random_seed", "42")])]
    for i, (cls, name, params) in enumerate(learners):
        y = 136 + i * 153
        op(cls, name, 648, y, params)
        op("apply_model", f"14{'abcd'[i]} Apply {name[4:]}", 782, y)
        op("performance_regression", f"15{'abcd'[i]} Performance {name[4:]}", 916, y,
           [("main_criterion", "root_mean_squared_error"), ("root_mean_squared_error", "true"), ("absolute_error", "true"),
            ("relative_error", "false"), ("squared_correlation", "true"), ("correlation", "true")])
        c("12a Copy Train", f"output {i + 1}", name, "training set")
        c(name, "model", f"14{'abcd'[i]} Apply {name[4:]}", "model")
        c("12b Copy Test", f"output {i + 1}", f"14{'abcd'[i]} Apply {name[4:]}", "unlabelled data")
        c(f"14{'abcd'[i]} Apply {name[4:]}", "labelled data", f"15{'abcd'[i]} Performance {name[4:]}", "labelled data")
        c(f"15{'abcd'[i]} Performance {name[4:]}", "performance", "Process", f"result {i + 1}")

    chain = ["01 Read city_day.csv", "01b Parse Numbers", "02 Filter 4 Cities", "03 Keep Rows With AQI", "04 Remove Duplicates", "05 Feature Engineering",
             "06 Select Features (drop AQI_Bucket)", "07 Set Role AQI = label", "08 City One-Hot"]
    for x, y in zip(chain, chain[1:]):
        c(x, "output" if x == "01 Read city_day.csv" else "example set output", y, "example set input")
    c("08 City One-Hot", "example set output", "09 Write Cleaned Dataset", "input")
    c("09 Write Cleaned Dataset", "through", "10 Split 80-20", "example set")
    c("10 Split 80-20", "partition 1", "11 Impute (train stats only)", "example set input")
    c("10 Split 80-20", "partition 2", "11b Apply Imputation to Test", "unlabelled data")
    c("11 Impute (train stats only)", "preprocessing model", "11b Apply Imputation to Test", "model")
    c("11 Impute (train stats only)", "example set output", "12a Copy Train", "input")
    c("11b Apply Imputation to Test", "labelled data", "12b Copy Test", "input")

    # Filter 3: only require AQI (not all attributes). Rewrite as expression for clarity.
    xml_ops = "".join(ops).replace(
        '<parameter key="condition_class" value="no_missing_attributes"/>',
        '<parameter key="condition_class" value="expression"/>\n        <parameter key="parameter_expression" value="!missing(AQI)"/>')
    doc = f'''<?xml version="1.0" encoding="UTF-8"?><process version="{V}">
  <context>
    <input/>
    <output/>
    <macros/>
  </context>
  <operator activated="true" class="process" compatibility="{V}" expanded="true" name="Process">
    <parameter key="logverbosity" value="init"/>
    <parameter key="random_seed" value="42"/>
    <parameter key="send_mail" value="never"/>
    <parameter key="encoding" value="SYSTEM"/>
    <description align="left" color="yellow" colored="false" width="126">VayuWatch 360 - same-day AQI estimation (Delhi, Bengaluru, Mumbai, Chennai; CPCB city_day.csv). Leak-free: AQI_Bucket removed, imputation learned on training split only. Compares Linear Regression, Decision Tree, Random Forest, Gradient Boosted Trees on RMSE / MAE / squared correlation.</description>
    <process expanded="true">{xml_ops}{"".join(conns)}
      <portSpacing port="source_input 1" spacing="0"/>
      <portSpacing port="sink_result 1" spacing="0"/>
      <portSpacing port="sink_result 2" spacing="0"/>
      <portSpacing port="sink_result 3" spacing="0"/>
      <portSpacing port="sink_result 4" spacing="0"/>
      <portSpacing port="sink_result 5" spacing="0"/>
    </process>
  </operator>
</process>
'''
    out = a.out or f"{a.team}_Process.rmp"
    open(out, "w", encoding="utf-8").write(doc)
    print("wrote", out)


if __name__ == "__main__":
    main()
