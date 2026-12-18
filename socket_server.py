
import socket
import threading

HOST = "127.0.0.1"
TCP_PORT = 6001
UDP_PORT = 6002


def start_tcp_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)

    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    server.bind((HOST, TCP_PORT))
    server.listen(5)

    print(f"TCP Server listening on {HOST}:{TCP_PORT}")

    while True:
        connection, address = server.accept()

        with connection:
            print("TCP connection received from:", address)

            message = connection.recv(1024).decode("utf-8")

            print("Received:", message)

            response = "TCP message received: " + message
            connection.sendall(response.encode("utf-8"))

def start_udp_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

    server.bind((HOST, UDP_PORT))

    print(f"UDP Server listening on {HOST}:{UDP_PORT}")

    while True:
        message, address = server.recvfrom(1024)

        received = message.decode("utf-8")
        print("UDP message received:", received)

        response = "UDP message received: " + received
        server.sendto(response.encode("utf-8"), address)

if __name__ == "__main__":
    tcp_thread = threading.Thread(target=start_tcp_server, daemon=True)
    udp_thread = threading.Thread(target=start_udp_server, daemon=True)

    tcp_thread.start()
    udp_thread.start()

    print("NetPilot TCP and UDP servers are running.")

    tcp_thread.join()
    udp_thread.join()