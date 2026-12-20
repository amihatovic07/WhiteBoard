from config import socketio 
from flask_socketio import join_room


@socketio.on("connect")
def handle_connect():
    print("A user connected")
    

@socketio.on("message")
def handle_message(data):
    print(data)