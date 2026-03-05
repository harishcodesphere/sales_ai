import re

with open('frontend/src/pages/shared/DashboardOverview.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix translations outside component scope
replacements = {
    'label: t("Sales")': 'label: "Sales"',
    'label: t("Orders")': 'label: "Orders"',
    'label: t("Customers")': 'label: "Customers"',
    'label: t("Products")': 'label: "Products"',
    'label: t("Regional")': 'label: "Regional"',
    'label: t("Financial")': 'label: "Financial"',
    'label: t("Inventory")': 'label: "Inventory"',
    'label: t("KPI Radar")': 'label: "KPI Radar"',
    'name: t("Completed")': 'name: "Completed"',
    'name: t("Pending")': 'name: "Pending"',
    'name: t("Cancelled")': 'name: "Cancelled"',
    '{tab.label}': '{t(tab.label)}',
}

for old, new in replacements.items():
    content = content.replace(old, new)


# The sub-charts are actually functional components defined outside DashboardOverview
# We need to pass the t function to them, or define them inside DashboardOverview
# Passing t down is the standard way if they are kept outside

# Actually, the simplest fix is to just replace the hardcoded strings with t("String") where applicable
# Let's fix missing t definition in subcharts by adding hook inside them, OR just changing t(..) back and we'll see
# But `t` is used in subcomponents now which don't have `t` defined.
# Let's add the hook to all sub-components.

components = ['SalesChart', 'OrdersChart', 'CustomersChart', 'ProductsChart', 'RegionalChart', 'FinancialChart', 'InventoryChart', 'RadarKPI', 'MetCard', 'DetailsModal', 'ProjectPulse', 'PredictionTile']

for comp in components:
    old_def = f"function {comp}("
    # find where the function starts
    idx = content.find(old_def)
    if idx != -1:
        # find the next curly brace
        brace_idx = content.find('{', idx)
        if brace_idx != -1:
            # insert the hook right after the curly brace
            hook = " const { t } = useTranslation(); "
            content = content[:brace_idx + 1] + hook + content[brace_idx + 1:]

with open('frontend/src/pages/shared/DashboardOverview.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed DashboardOverview translations")
