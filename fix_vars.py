import os, re

files_to_fix = [
    ('src/components/ChatBot/FloatingChatBot.tsx', r'Bot,\s*', ''),
    ('src/components/Pages/DashboardConfigPage.tsx', r'Settings2,\s*', ''),
    ('src/components/Pages/DashboardConfigPage.tsx', r'Eye,\s*', ''),
    ('src/components/Pages/ThemeStudioPage.tsx', r'Palette,\s*', ''),
    ('src/pages/admin/ApiKeys.tsx', r'import React.*?;', ''),
    ('src/pages/admin/ApiKeys.tsx', r'Eye,\s*', ''),
    ('src/pages/admin/ApiKeys.tsx', r'EyeOff,\s*', ''),
    ('src/pages/admin/AuditLogs.tsx', r'import React.*?;', ''),
    ('src/pages/admin/AuditLogs.tsx', r'ClipboardList,\s*', ''),
    ('src/pages/admin/AuditLogs.tsx', r'Database,\s*', ''),
    ('src/pages/admin/BillingInvoices.tsx', r'import React.*?;', ''),
    ('src/pages/admin/DataSources.tsx', r'import React.*?;', ''),
    ('src/pages/admin/EmbeddingsData.tsx', r'import React.*?;', ''),
    ('src/pages/admin/GlobalSettings.tsx', r'import React.*?;', ''),
    ('src/pages/admin/GlobalSettings.tsx', r'Settings,\s*', ''),
    ('src/pages/admin/GlobalSettings.tsx', r'Paintbrush,\s*', ''),
    ('src/pages/admin/IntegrationHub.tsx', r'import React.*?;', ''),
    ('src/pages/admin/IntegrationHub.tsx', r'Globe,\s*', ''),
    ('src/pages/admin/ModelTuning.tsx', r'import React.*?;', ''),
    ('src/pages/admin/PromptLab.tsx', r'import React.*?;', ''),
    ('src/pages/admin/RoleBasedAccess.tsx', r'import React.*?;', ''),
    ('src/pages/admin/RoleBasedAccess.tsx', r'Check,\s*', ''),
    ('src/pages/admin/SecurityConsole.tsx', r'import React.*?;', ''),
    ('src/pages/admin/UsageAnalytics.tsx', r'import React.*?;', ''),
    ('src/pages/LandingPage_new.tsx', r'useRef,\s*', ''),
    ('src/pages/LandingPage_new.tsx', r'let i = 0;', ''),
    ('src/pages/user/MyReports.tsx', r'XAxis,\s*', ''),
    ('src/pages/user/MyReports.tsx', r'YAxis,\s*', ''),
    ('src/pages/user/MyReports.tsx', r'CartesianGrid,\s*', ''),
]

for file_path, pattern, replacement in files_to_fix:
    full_path = os.path.join('frontend', file_path)
    if os.path.exists(full_path):
        with open(full_path, 'r', encoding='utf-8') as f:
            content = f.read()
        content = re.sub(pattern, replacement, content)
        with open(full_path, 'w', encoding='utf-8') as f:
            f.write(content)

# Fix Dashboard unused t
dash_path = 'frontend/src/pages/shared/DashboardOverview.tsx'
with open(dash_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace all unused t instances
lines = content.split('\n')
for i in [150, 188, 225, 243, 366, 446, 477, 515]:
    if len(lines) > i:
        lines[i] = lines[i].replace('const { t } = useTranslation();', '')

# Also remove isOpen in line 445 (0-indexed 445)
if len(lines) > 445:
    lines[445] = lines[445].replace('isOpen, ', '')

content = '\n'.join(lines)
with open(dash_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed most unused var warnings")
