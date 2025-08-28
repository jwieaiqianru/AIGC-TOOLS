#!/usr/bin/env python3
"""
测试脚本：检查Gemini SDK的正确使用方法
"""
import sys
sys.path.append('/Users/yezicoco/Source/claude/aigc-tools/backend')

# 设置一个临时的API key用于测试SDK方法签名
import os
os.environ['GEMINI_API_KEY'] = 'test_key'

from google import genai

# 尝试创建客户端并查看方法签名
try:
    client = genai.Client(api_key='test_key')
    
    # 查看files.upload方法的参数
    import inspect
    upload_sig = inspect.signature(client.files.upload)
    print("files.upload方法签名:", upload_sig)
    
    # 查看文档
    print("\nfiles.upload方法文档:")
    print(client.files.upload.__doc__)
    
except Exception as e:
    print(f"创建客户端时出错: {e}")
    
# 也测试一下导入和基本结构
try:
    from google.genai import types
    print("\n成功导入 google.genai.types")
    
    # 查看Content和Part的结构
    print("Content类的方法:", [method for method in dir(types.Content) if not method.startswith('_')])
    print("Part类的方法:", [method for method in dir(types.Part) if not method.startswith('_')])
    
except Exception as e:
    print(f"导入types时出错: {e}")