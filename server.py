
from flask import Flask, request, jsonify
import socket
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


@app.route("/")
def home():
    return jsonify({
        "message": "NetPilot Backend is running!",
        "status": "Online"
    })


@app.route("/api/status")
def status():
    return jsonify({
        "status": "success",
        "message": "NetPilot API is working."
    })

@app.route("/api/send-message", methods=["POST"])
def send_message():
    data = request.get_json(silent=True) or {}

    protocol = data.get("protocol", "").upper()
    message = data.get("message", "").strip()

    if protocol not in ["TCP", "UDP"]:
        return jsonify({"status": "error", "message": "Invalid protocol."}), 400

    if not message or len(message) > 1024:
        return jsonify({"status": "error", "message": "Enter a message of 1 to 1024 characters."}), 400

    try:
        if protocol == "TCP":
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as client:
                client.settimeout(3)
                client.connect(("127.0.0.1", 6001))
                client.sendall(message.encode("utf-8"))
                response = client.recv(1024).decode("utf-8")

        else:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as client:
                client.settimeout(3)
                client.sendto(message.encode("utf-8"), ("127.0.0.1", 6002))
                response, _ = client.recvfrom(1024)
                response = response.decode("utf-8")

        return jsonify({
            "status": "success",
            "protocol": protocol,
            "sent": message,
            "received": response
        })

    except OSError as error:
        return jsonify({
            "status": "error",
            "message": "Socket communication failed: " + str(error)
        }), 500



if __name__ == "__main__":
    app.run(debug=True, port=5000)
