#!/usr/bin/env python3
"""
测试脚本：检查Gemini SDK的files.get方法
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
    
    # 查看files.get方法的参数
    import inspect
    get_sig = inspect.signature(client.files.get)
    print("files.get方法签名:", get_sig)
    
    # 查看文档
    print("\nfiles.get方法文档:")
    print(client.files.get.__doc__)
    
    # 查看files.list方法
    print("\nfiles.list方法签名:", inspect.signature(client.files.list))
    print("\nfiles.list方法文档:")
    print(client.files.list.__doc__)
    
except Exception as e:
    print(f"创建客户端时出错: {e}")