import os

def fix_imports(path, add_react=False):
    full_path = os.path.join('frontend', path)
    if not os.path.exists(full_path): return
    with open(full_path, 'r', encoding='utf-8') as f:
        content = f.read()
    if add_react and 'import { useState } from "react";' not in content:
        content = 'import { useState } from "react";\n' + content
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)

fix_imports('src/pages/admin/IntegrationHub.tsx', True)
fix_imports('src/pages/admin/PromptLab.tsx', True)
fix_imports('src/pages/admin/RoleBasedAccess.tsx', True)

import re
def fix_content(path, pattern, repl):
    full_path = os.path.join('frontend', path)
    if not os.path.exists(full_path): return
    with open(full_path, 'r', encoding='utf-8') as f:
        content = f.read()
    content = re.sub(pattern, repl, content)
    with open(full_path, 'w', encoding='utf-8') as f:
        f.write(content)

fix_content('src/components/ChatBot/FloatingChatBot.tsx', r'Bot,?\s*', '')
fix_content('src/pages/admin/AuditLogs.tsx', r'Database,?\s*', '')
fix_content('src/pages/admin/RoleBasedAccess.tsx', r'ShieldShieldAlert', 'ShieldAlert, ShieldCheck')
fix_content('src/pages/admin/RoleBasedAccess.tsx', r'Check,?\s*', '')
fix_content('src/pages/LandingPage_new.tsx', r'let i = 0;', '')

print("Fixed more vars")
