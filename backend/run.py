import uvicorn
import psutil
import signal
import time
import os
from app.main import app

def find_process_by_port(port):
    """查找占用指定端口的进程"""
    for proc in psutil.process_iter(['pid', 'name', 'connections']):
        try:
            connections = proc.info['connections']
            if connections:
                for conn in connections:
                    if conn.laddr.port == port:
                        return proc
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            pass
    return None

def kill_process_on_port(port):
    """杀死占用指定端口的进程"""
    process = find_process_by_port(port)
    if process:
        print(f"发现端口 {port} 被进程 {process.pid} ({process.info['name']}) 占用")
        try:
            # 尝试优雅地终止进程
            process.terminate()
            process.wait(timeout=5)
            print(f"已优雅终止进程 {process.pid}")
        except psutil.TimeoutExpired:
            # 如果优雅终止失败，强制杀死进程
            process.kill()
            print(f"已强制终止进程 {process.pid}")
        except psutil.NoSuchProcess:
            print(f"进程 {process.pid} 已不存在")
        return True
    return False

if __name__ == "__main__":
    port = 8080
    host = "127.0.0.1"
    
    # 检查端口是否被占用，如果是则终止占用进程
    if kill_process_on_port(port):
        print(f"等待端口 {port} 释放...")
        time.sleep(2)
    
    print(f"启动服务器 {host}:{port}")
    uvicorn.run(
        "app.main:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )