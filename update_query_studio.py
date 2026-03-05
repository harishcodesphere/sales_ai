import re

with open('frontend/src/components/Pages/QueryStudioPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add import
import_stmt = "import { useTranslation } from 'react-i18next';\n"
if import_stmt not in content:
    content = re.sub(r'(import \{ useTheme \} from "../../contexts/ThemeContext";)', r'\1\n' + import_stmt, content)

# Add hook inside component
hook_stmt = "    const { t } = useTranslation();\n"
if hook_stmt not in content:
    content = re.sub(r'(export default function QueryStudioPage\(\) {)', r'\1\n' + hook_stmt, content)

# Replace strings
content = content.replace('"Neural Query Core"', 't("Neural Query Core")')
content = content.replace('>Neural Query Core<', '>{t("Neural Query Core")}<')
content = content.replace('>The workspace is ready. Ask any question about your <', '>{t("The workspace is ready. Ask any question about your")}<')
content = content.replace('> data to begin analysis.<', '>{t("data to begin analysis.")}<')
content = content.replace('>SAP ANALYTICS AGENT<', '>{t("SAP ANALYTICS AGENT")}<')
content = content.replace('>SHIFT+ENTER FOR MULTILINE<', '>{t("SHIFT+ENTER FOR MULTILINE")}<')
content = content.replace('>Smart Scenarios<', '>{t("Smart Scenarios")}<')
content = content.replace('>Ask any question about your <', '>{t("Ask any question about your")} <')
content = content.replace('>SAP S/4HANA<', '>{t("SAP S/4HANA")}<')

with open('frontend/src/components/Pages/QueryStudioPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated QueryStudioPage.tsx")
