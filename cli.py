import os

def dev():
    os.system("uv run manage.py migrate")
    os.system("uv run manage.py runserver")
