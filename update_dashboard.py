import re

with open('frontend/src/pages/shared/DashboardOverview.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add import
import_stmt = "import { useTranslation } from 'react-i18next';\n"
if import_stmt not in content:
    content = re.sub(r'(import \{ useTheme \} from "../../contexts/ThemeContext";)', r'\1\n' + import_stmt, content)

# Add hook inside component
hook_stmt = "    const { t } = useTranslation();\n"
if hook_stmt not in content:
    content = re.sub(r'(export default function DashboardOverview\(\) {\n    const \{ theme \} = useTheme\(\);)', r'\1\n' + hook_stmt, content)

# Replace strings
content = content.replace('"Global Intelligence Center"', 't("Global Intelligence Center")')
content = content.replace('>Global Intelligence Center<', '>{t("Global Intelligence Center")}<')
content = content.replace('>System Time<', '>{t("SYSTEM TIME")}<')
content = content.replace('"Total Sales Orders"', 't("Total Sales Orders")')
content = content.replace('"Total Revenue"', 't("Total Revenue")')
content = content.replace('"Active Customers"', 't("Active Customers")')
content = content.replace('"Open POs"', 't("Open POs")')
content = content.replace('>vs last month<', '>{t("vs last month")}<')
content = content.replace('>Gateway<', '>{t("Gateway")}<')
content = content.replace('>3-LAYER<', '>{t("3-LAYER")}<')
content = content.replace('>PROTECTION<', '>{t("PROTECTION")}<')
content = content.replace('>Intelligence<', '>{t("Intelligence")}<')
content = content.replace('>SAP Core Pulse<', '>{t("SAP Core Pulse")}<')
content = content.replace('label: "Sales"', 'label: t("Sales")')
content = content.replace('label: "Orders"', 'label: t("Orders")')
content = content.replace('label: "Customers"', 'label: t("Customers")')
content = content.replace('label: "Products"', 'label: t("Products")')
content = content.replace('label: "Regional"', 'label: t("Regional")')
content = content.replace('label: "Financial"', 'label: t("Financial")')
content = content.replace('label: "Inventory"', 'label: t("Inventory")')
content = content.replace('label: "KPI Radar"', 'label: t("KPI Radar")')

# Chart headers
content = content.replace('>Monthly Orders<', '>{t("Monthly Orders")}<')
content = content.replace('>Revenue Trend<', '>{t("Revenue Trend")}<')
content = content.replace('>Status<', '>{t("Status")}<')
content = content.replace('>Performance Radar<', '>{t("Performance Radar")}<')

# Additional replacements in array
content = content.replace('name: "Completed"', 'name: t("Completed")')
content = content.replace('name: "Pending"', 'name: t("Pending")')
content = content.replace('name: "Cancelled"', 'name: t("Cancelled")')

with open('frontend/src/pages/shared/DashboardOverview.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated DashboardOverview.tsx")
