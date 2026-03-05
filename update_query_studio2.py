import re

with open('frontend/src/components/Pages/QueryStudioPage.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add import
import_stmt = "import { useTranslation } from 'react-i18next';\n"
if "useTranslation" not in content:
    content = content.replace('import {\n    Sparkles,', import_stmt + 'import {\n    Sparkles,')

# Add hook inside component
hook_stmt = "    const { t } = useTranslation();\n"
if "const { t } = useTranslation();" not in content:
    content = content.replace('export default function QueryStudioPage() {\n    const [query, setQuery] = useState("");', 'export default function QueryStudioPage() {\n' + hook_stmt + '    const [query, setQuery] = useState("");')

with open('frontend/src/components/Pages/QueryStudioPage.tsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("Updated QueryStudioPage.tsx")
