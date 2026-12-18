
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const canvas = document.getElementById("networkCanvas");
    const message = document.getElementById("builderMessage");

    let deviceCount = 0;
    let connectMode = false;
    let selectedDevices = [];
    let selectedDeviceId = null;
    let selectedLinkId = null;

    // ==========================================
    // CYTOSCAPE NETWORK INITIALIZATION
    // ==========================================

    const cy = cytoscape({
        container: canvas,
        elements: [],

        style: [
            {
                selector: "node",
                style: {
                    "label": "data(label)",
                    "text-valign": "bottom",
                    "text-margin-y": 10,
                    "color": "#ffffff",
                    "background-color": "#0284c7",
                    "width": 55,
                    "height": 55,
                    "font-size": 12
                }
            },
            {
                selector: 'node[type = "Router"]',
                style: {
                    "background-color": "#16a34a",
                    "shape": "diamond"
                }
            },
            {
                selector: 'node[type = "Switch"]',
                style: {
                    "background-color": "#d97706",
                    "shape": "rectangle"
                }
            },
            {
                selector: "node.selected",
                style: {
                    "border-width": 4,
                    "border-color": "#38bdf8"
                }
            },
            {
                selector: "edge",
                style: {
                    "width": 3,
                    "line-color": "#94a3b8",
                    "curve-style": "bezier",
                    "label": "data(label)",
                    "font-size": 10,
                    "color": "#ffffff",
                    "text-background-color": "#172337",
                    "text-background-opacity": 1,
                    "text-background-padding": 3
                }
            },
            {
                selector: "edge.selected",
                style: {
                    "line-color": "#38bdf8",
                    "width": 5
                }
            },
            {
                selector: "node.route",
                style: {
                    "border-width": 5,
                    "border-color": "#22c55e"
                }
            },
            {
                selector: "edge.route",
                style: {
                    "line-color": "#22c55e",
                    "width": 6
                }
            }
        ],

        layout: {
            name: "grid",
            padding: 40
        }
    });


    // ==========================================
    // UPDATE NETWORK STATISTICS
    // ==========================================


function updateStatistics() {

    const nodes = cy.nodes().length;
    const edges = cy.edges().length;

    document.querySelectorAll(".stats .card")[0]
        .querySelector("p").textContent = nodes;

    document.querySelectorAll(".stats .card")[1]
        .querySelector("p").textContent = edges;

    // Network Status
    const networkStatus = document.getElementById("networkStatus");

    if (networkStatus) {
        if (nodes === 0) {
            networkStatus.textContent = "Not Connected";
        }
        else if (nodes === 1) {
            networkStatus.textContent = "No Connections";
        }
        else if (edges === 0) {
            networkStatus.textContent = "Not Connected";
        }
        else {
            networkStatus.textContent = "Connected";
        }
    }

    // Average Network Latency
    const latencyCard = document.getElementById("networkLatency");

    if (latencyCard) {

        if (edges === 0) {
            latencyCard.textContent = "-- ms";
        }
        else {

            let totalLatency = 0;
            let validLinks = 0;

            cy.edges().forEach(edge => {

                const latency = Number(edge.data("latency"));

                if (Number.isFinite(latency) && latency >= 0) {
                    totalLatency += latency;
                    validLinks++;
                }
            });

            if (validLinks > 0) {
                const averageLatency = totalLatency / validLinks;
                latencyCard.textContent =
                    averageLatency.toFixed(2) + " ms";
            }
            else {
                latencyCard.textContent = "-- ms";
            }
        }
    }
}


    // ==========================================
    // POPULATE ROUTING DEVICE DROPDOWNS
    // ==========================================

    

    // ==========================================
    // POPULATE ALL DEVICE DROPDOWNS
    // ==========================================

    
function populateDeviceDropdowns() {

    const sourceSelect = document.getElementById("sourceDevice");
    const destinationSelect = document.getElementById("destinationDevice");
    const senderSelect = document.getElementById("senderDevice");
    const receiverSelect = document.getElementById("receiverDevice");

    if (!sourceSelect || !destinationSelect ||
        !senderSelect || !receiverSelect) {
        console.error("Device dropdown elements not found.");
        return;
    }

    const oldValues = {
        source: sourceSelect.value,
        destination: destinationSelect.value,
        sender: senderSelect.value,
        receiver: receiverSelect.value
    };

    sourceSelect.innerHTML = '<option value="">Select Source Device</option>';
    destinationSelect.innerHTML = '<option value="">Select Destination Device</option>';
    senderSelect.innerHTML = '<option value="">Select Sender</option>';
    receiverSelect.innerHTML = '<option value="">Select Receiver</option>';

    const devices = cy.nodes();

    console.log("Devices found:", devices.length);

    devices.forEach(node => {

        const id = node.id();
        const label = node.data("label");

        [sourceSelect, destinationSelect, senderSelect, receiverSelect]
            .forEach(select => {

                const option = document.createElement("option");
                option.value = id;
                option.textContent = label;
                select.appendChild(option);
            });
    });

    if (cy.getElementById(oldValues.source).length > 0)
        sourceSelect.value = oldValues.source;

    if (cy.getElementById(oldValues.destination).length > 0)
        destinationSelect.value = oldValues.destination;

    if (cy.getElementById(oldValues.sender).length > 0)
        senderSelect.value = oldValues.sender;

    if (cy.getElementById(oldValues.receiver).length > 0)
        receiverSelect.value = oldValues.receiver;
}


    // ==========================================
    // CLEAR ROUTE DISPLAY
    // ==========================================


    function clearRouteDisplay() {

        cy.nodes().removeClass("route");
        cy.edges().removeClass("route");

        document.getElementById("routeStatus").textContent =
            "No route calculated yet.";

        document.getElementById("routePath").textContent =
            "Best Path: --";

        document.getElementById("routeLatency").textContent =
            "Total Latency: --";
    }
    // ==========================================
// MESSAGE TRAVELLING ANIMATION
// ==========================================

function animateMessage(path, message) {

    if (!path || path.length < 2) {
        return Promise.resolve();
    }

    return new Promise(resolve => {

        let index = 0;

        const packet = cy.add({
            group: "nodes",
            data: {
                id: "messagePacket_" + Date.now(),
                label: "✉",
                type: "packet"
            },
        position: {
    x: cy.getElementById(path[0]).position("x") + 35,
    y: cy.getElementById(path[0]).position("y") - 35
},
            selectable: false,
            grabbable: false
        });

        packet.style({
            "width": 25,
            "height": 25,
            "background-color": "#facc15",
            "label": "✉",
            "color": "#000000",
            "font-size": 15,
            "text-valign": "center",
            "text-halign": "center",
            "border-width": 2,
            "border-color": "#ffffff",
            "z-index": 999
        });

        function moveToNextDevice() {

            if (index >= path.length - 1) {

                packet.remove();

                resolve();
                return;
            }

            const nextDevice =
                cy.getElementById(path[index + 1]);

            const position = nextDevice.position();

            packet.animate(
                {
                    position: {
                        x: position.x,
                        y: position.y
                    }
                },
                {
                    duration: 8000,
                    easing: "ease-in-out",
                    complete: () => {

                        const deviceName =
                            nextDevice.data("label");

                        document.getElementById("socketStatus")
                            .textContent =
                            "Message reached " + deviceName;

                        index++;

                        moveToNextDevice();
                    }
                }
            );
        }

        moveToNextDevice();

    });
}
// ==========================================
// FIND MESSAGE ROUTE
// ==========================================

function findMessagePath(source, destination) {

    const distances = {};
    const previous = {};
    const unvisited = new Set(
        cy.nodes().map(node => node.id())
    );

    unvisited.forEach(id => {
        distances[id] = Infinity;
        previous[id] = null;
    });

    distances[source] = 0;

    while (unvisited.size > 0) {

        let current = null;
        let smallestDistance = Infinity;

        for (const id of unvisited) {
            if (distances[id] < smallestDistance) {
                smallestDistance = distances[id];
                current = id;
            }
        }

        if (current === null) break;
        if (current === destination) break;

        unvisited.delete(current);

        cy.getElementById(current)
            .connectedEdges()
            .forEach(edge => {

                const latency = Number(edge.data("latency"));
                const loss = Number(edge.data("loss"));

                if (
                    !Number.isFinite(latency) ||
                    latency <= 0 ||
                    loss >= 100
                ) {
                    return;
                }

                const neighbor =
                    edge.source().id() === current
                        ? edge.target().id()
                        : edge.source().id();

                if (!unvisited.has(neighbor)) return;

                const newDistance =
                    distances[current] + latency;

                if (newDistance < distances[neighbor]) {
                    distances[neighbor] = newDistance;
                    previous[neighbor] = current;
                }
            });
    }

    if (!Number.isFinite(distances[destination])) {
        return null;
    }

    const path = [];
    let current = destination;

    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }

    return path;
}


    // ==========================================
    // DIJKSTRA INTELLIGENT ROUTING ALGORITHM
    // ==========================================

    function findBestRoute() {

        const source = document.getElementById("sourceDevice").value;
        const destination = document.getElementById("destinationDevice").value;

        clearRouteDisplay();

        if (!source || !destination) {

            document.getElementById("routeStatus").textContent =
                "Please select both source and destination.";

            return;
        }

        if (source === destination) {

            document.getElementById("routeStatus").textContent =
                "Source and destination must be different.";

            return;
        }

        const nodes = cy.nodes().map(node => node.id());

        const distances = {};
        const previous = {};
        const unvisited = new Set(nodes);

        nodes.forEach(id => {
            distances[id] = Infinity;
            previous[id] = null;
        });

        distances[source] = 0;

        while (unvisited.size > 0) {

            let current = null;
            let smallestDistance = Infinity;

            for (const id of unvisited) {

                if (distances[id] < smallestDistance) {
                    smallestDistance = distances[id];
                    current = id;
                }
            }

            if (current === null) break;
            if (current === destination) break;

            unvisited.delete(current);

            const connectedEdges =
                cy.getElementById(current).connectedEdges();

            connectedEdges.forEach(edge => {

                const latency = Number(edge.data("latency"));
                const loss = Number(edge.data("loss"));

                // Ignore invalid or completely unavailable links.
                if (
                    !Number.isFinite(latency) ||
                    latency <= 0 ||
                    loss >= 100
                ) {
                    return;
                }

                const neighbor = edge.source().id() === current
                    ? edge.target().id()
                    : edge.source().id();

                if (!unvisited.has(neighbor)) return;

                const newDistance = distances[current] + latency;

                if (newDistance < distances[neighbor]) {

                    distances[neighbor] = newDistance;
                    previous[neighbor] = current;
                }
            });
        }

        // Check whether a route exists.
        if (!Number.isFinite(distances[destination])) {

            document.getElementById("routeStatus").textContent =
                "No available route found between these devices.";

            return;
        }

        // Reconstruct the best path.
        const path = [];
        let current = destination;

        while (current !== null) {

            path.unshift(current);
            current = previous[current];
        }

        // Highlight route nodes.
        path.forEach(id => {
            cy.getElementById(id).addClass("route");
        });

        // Highlight route connections.
        for (let i = 0; i < path.length - 1; i++) {

            const edge = cy.edges().filter(edge =>

                (edge.source().id() === path[i] &&
                 edge.target().id() === path[i + 1]) ||

                (edge.source().id() === path[i + 1] &&
                 edge.target().id() === path[i])
            );

            edge.addClass("route");
        }

        const routeNames = path.map(id =>
            cy.getElementById(id).data("label")
        );

        document.getElementById("routeStatus").textContent =
            "Route found successfully!";

        document.getElementById("routePath").textContent =
            "Best Path: " + routeNames.join(" → ");

        document.getElementById("routeLatency").textContent =
            "Total Latency: " + distances[destination] + " ms";
    }


    // ==========================================
    // CLEAR DEVICE INFORMATION
    // ==========================================

    function clearDeviceDetails() {

        selectedDeviceId = null;

        document.getElementById("deviceName").textContent =
            "No device selected";

        document.getElementById("deviceType").textContent =
            "Type: --";

        document.getElementById("deviceId").textContent =
            "Device ID: --";
    }


    // ==========================================
    // CLEAR LINK INFORMATION
    // ==========================================

    function clearLinkDetails() {

        selectedLinkId = null;

        document.getElementById("linkName").textContent =
            "No link selected";

        document.getElementById("linkLatency").textContent =
            "Latency: --";

        document.getElementById("linkBandwidth").textContent =
            "Bandwidth: --";

        document.getElementById("linkLoss").textContent =
    function showDeviceDetails(node) {

        selectedDeviceId = node.id();
        selectedLinkId = null;

        cy.elements().removeClass("selected");
        node.addClass("selected");

        document.getElementById("deviceName").textContent =
            "Name: " + node.data("label");

        document.getElementById("deviceType").textContent =
            "Type: " + node.data("type");

        document.getElementById("deviceId").textContent =
            "Device ID: " + node.id();

        clearLinkDetails();

        message.textContent = 
            "Packet Loss: --";
    }


    // ==========================================
    // SHOW DEVICE INFORMATION
    // ==========================================
node.data("label") + " selected.";
    }


    // ==========================================
    // SHOW LINK INFORMATION
    // ==========================================

    function showLinkDetails(edge) {

        selectedLinkId = edge.id();
        selectedDeviceId = null;

        cy.elements().removeClass("selected");
        edge.addClass("selected");

        const source = cy.getElementById(edge.data("source"));
        const target = cy.getElementById(edge.data("target"));

        document.getElementById("linkName").textContent =
            source.data("label") + " - " + target.data("label");

        document.getElementById("linkLatency").textContent =
            "Latency: " + edge.data("latency") + " ms";

        document.getElementById("linkBandwidth").textContent =
            "Bandwidth: " + edge.data("bandwidth") + " Mbps";

        document.getElementById("linkLoss").textContent =
            "Packet Loss: " + edge.data("loss") + "%";

        clearDeviceDetails();

        message.textContent = "Link selected.";
    }


    // ==========================================
    // ADD NETWORK DEVICE
    // ==========================================

    function addDevice(type) {

        deviceCount++;

        const id = "device" + deviceCount;

        cy.add({
            group: "nodes",
            data: {
                id: id,
                label: type + " " + deviceCount,
                type: type
            }
        });

        cy.layout({
            name: "grid",
            padding: 40
        }).run();

        message.textContent = type + " added successfully.";

        updateStatistics();
        populateDeviceDropdowns();
        cy.fit(cy.nodes(), 50);
    }


    // ==========================================
    // ADD PC BUTTON
    // ==========================================

    document.getElementById("addPC").addEventListener("click", () => {
        addDevice("PC");
    });


    // ==========================================
    // ADD ROUTER BUTTON
    // ==========================================

    document.getElementById("addRouter").addEventListener("click", () => {
        addDevice("Router");
    });


    // ==========================================
    // ADD SWITCH BUTTON
    // ==========================================

    document.getElementById("addSwitch").addEventListener("click", () => {
        addDevice("Switch");
    });


    // ==========================================
    // CONNECT DEVICES BUTTON
    // ==========================================

    document.getElementById("connectDevices").addEventListener("click", () => {

        connectMode = !connectMode;
        selectedDevices = [];

        cy.nodes().removeClass("selected");

        message.textContent = connectMode
            ? "Select two devices to connect them."
            : "Connection mode disabled.";
    });


    // ==========================================
    // SELECT AND CONNECT NETWORK DEVICES
    // ==========================================

    cy.on("tap", "node", function (event) {

        const node = event.target;

        if (!connectMode) {
            showDeviceDetails(node);
            return;
        }

        if (selectedDevices.includes(node.id())) {
            return;
        }

        selectedDevices.push(node.id());
        node.addClass("selected");

        if (selectedDevices.length === 2) {

            const first = selectedDevices[0];
            const second = selectedDevices[1];

            const alreadyConnected = cy.edges().some(edge =>

                (edge.source().id() === first &&
                 edge.target().id() === second) ||

                (edge.source().id() === second &&
                 edge.target().id() === first)
            );

            if (alreadyConnected) {

                message.textContent =
                    "These devices are already connected.";

            } else {

                const latency = Number(
                    prompt("Enter link latency in milliseconds:", "20")
                );

                if (!Number.isFinite(latency) || latency <= 0) {

                    message.textContent = "Invalid latency value.";

                    selectedDevices = [];
                    cy.nodes().removeClass("selected");

                    return;
                }

                const bandwidth = Number(
                    prompt("Enter bandwidth in Mbps:", "100")
                );

                if (!Number.isFinite(bandwidth) || bandwidth <= 0) {

                    message.textContent = "Invalid bandwidth value.";

                    selectedDevices = [];
                    cy.nodes().removeClass("selected");

                    return;
                }

                const loss = Number(
                    prompt("Enter packet loss percentage (0-100):", "0")
                );

                if (
                    !Number.isFinite(loss) ||
                    loss < 0 ||
                    loss > 100
                ) {

                    message.textContent = "Invalid packet loss value.";

                    selectedDevices = [];
                    cy.nodes().removeClass("selected");

                    return;
                }

                const edgeId = "link" + (cy.edges().length + 1);

                cy.add({
                    group: "edges",
                    data: {
                        id: edgeId,
                        source: first,
                        target: second,
                        latency: latency,
                        bandwidth: bandwidth,
                        loss: loss,
                        label: latency + " ms"
                    }
                });

                message.textContent =
                    "Link created with its properties.";
            }

            selectedDevices = [];
            cy.nodes().removeClass("selected");
            connectMode = false;

            populateDeviceDropdowns();
        } else {

            message.textContent = "Select one more device.";
        }

        updateStatistics();
    });


    // ==========================================
    // SELECT LINK INFORMATION
    // ==========================================

    cy.on("tap", "edge", function (event) {

        if (!connectMode) {
            showLinkDetails(event.target);
        }
    });


    // ==========================================
    // EDIT LINK PROPERTIES
    // ==========================================

    document.getElementById("editLink").addEventListener("click", () => {

        if (!selectedLinkId) {

            message.textContent = "Please select a link first.";
            return;
        }

        const edge = cy.getElementById(selectedLinkId);

        const latency = Number(
            prompt("Enter new latency (ms):", edge.data("latency"))
        );

        if (!Number.isFinite(latency) || latency <= 0) {

            message.textContent = "Invalid latency value.";
            return;
        }

        const bandwidth = Number(
            prompt("Enter new bandwidth (Mbps):", edge.data("bandwidth"))
        );

        if (!Number.isFinite(bandwidth) || bandwidth <= 0) {

            message.textContent = "Invalid bandwidth value.";
            return;
        }

        const loss = Number(
            prompt("Enter new packet loss (0-100):", edge.data("loss"))
        );

        if (!Number.isFinite(loss) || loss < 0 || loss > 100) {

            message.textContent = "Invalid packet loss value.";
            return;
        }

        edge.data({
            latency: latency,
            bandwidth: bandwidth,
            loss: loss,
            label: latency + " ms"
        });

        showLinkDetails(edge);

        message.textContent = "Link properties updated.";
    });


    // ==========================================
    // REMOVE SELECTED DEVICE
    // ==========================================

    document.getElementById("removeDevice").addEventListener("click", () => {

        if (!selectedDeviceId) {

            message.textContent = "Please select a device first.";
            return;
        }

        const device = cy.getElementById(selectedDeviceId);
        const deviceName = device.data("label");

        device.remove();

        clearDeviceDetails();
        clearLinkDetails();

        updateStatistics();
        populateDeviceDropdowns();
        clearRouteDisplay();

        message.textContent = deviceName + " removed successfully.";
    });


    // ==========================================
    // CLEAR COMPLETE NETWORK
    // ==========================================

    document.getElementById("clearNetwork").addEventListener("click", () => {

        cy.elements().remove();

        deviceCount = 0;
        selectedDevices = [];
        connectMode = false;

        clearDeviceDetails();
        clearLinkDetails();

        updateStatistics();
        populateDeviceDropdowns();
        clearRouteDisplay();

        message.textContent = "Network cleared.";
    });


    // ==========================================
    // INTELLIGENT ROUTING BUTTON
    // ==========================================

    document.getElementById("findBestRoute")
        .addEventListener("click", findBestRoute);

function updateMonitoring() {
    const activeDevicesElement = document.getElementById("activeDevices");
    const activeLinksElement = document.getElementById("monitorActiveLinks");
    const averageLatencyElement = document.getElementById("averageLatency");
    const averagePacketLossElement = document.getElementById("averagePacketLoss");

    const deviceMonitoringElement = document.getElementById("deviceMonitoring");
    const linkMonitoringElement = document.getElementById("linkMonitoring");

    if (
    !activeDevicesElement ||
    !activeLinksElement ||
    !averageLatencyElement ||
    !averagePacketLossElement ||
    !deviceMonitoringElement ||
    !linkMonitoringElement
) {
    return;
}
    const devices = cy.nodes();
    const links = cy.edges();

    let totalLatency = 0;
    let totalPacketLoss = 0;

    activeDevicesElement.textContent = devices.length;
    activeLinksElement.textContent = links.length;

    deviceMonitoringElement.innerHTML = "";
    linkMonitoringElement.innerHTML = "";

    devices.forEach((device) => {
        const name = device.data("label") || device.id();
        const type = device.data("type") || "Device";

        deviceMonitoringElement.innerHTML += `
            <div class="device-details">
                <strong>${name}</strong>
                <p>Type: ${type}</p>
                <p>Status: Active</p>
            </div>
        `;
    });

    links.forEach((link) => {
        const latency = Number(link.data("latency")) || 0;
        const packetLoss = Number(link.data("loss")) || 0;
        const bandwidth = link.data("bandwidth") || 0;

        totalLatency += latency;
        totalPacketLoss += packetLoss;

        linkMonitoringElement.innerHTML += `
            <div class="device-details">
                <strong>${link.source().data("label")} → ${link.target().data("label")}</strong>
                <p>Latency: ${latency} ms</p>
                <p>Bandwidth: ${bandwidth} Mbps</p>
                <p>Packet Loss: ${packetLoss}%</p>
                <p>Status: Active</p>
            </div>
        `;
    });

    const averageLatency = links.length
        ? (totalLatency / links.length).toFixed(2)
        : 0;

    const averagePacketLoss = links.length
        ? (totalPacketLoss / links.length).toFixed(2)
        : 0;

    averageLatencyElement.textContent = averageLatency + " ms";
    averagePacketLossElement.textContent = averagePacketLoss + "%";
}

// ==========================================
// CONGESTION DETECTION
// ==========================================

function detectCongestion() {
    const trafficInput = document.getElementById("trafficLoad");
    const simulateButton = document.getElementById("simulateTraffic");
    const congestionStatus = document.getElementById("congestionStatus");
    const linkUtilization = document.getElementById("linkUtilization");

    simulateButton.addEventListener("click", () => {
        const traffic = Number(trafficInput.value);

        if (!Number.isFinite(traffic) || traffic < 0) {
            congestionStatus.textContent = "Please enter a valid traffic value.";
            linkUtilization.textContent = "Link Utilization: --";
            return;
        }

        const selectedLinks = cy.edges();

        if (selectedLinks.length === 0) {
            congestionStatus.textContent = "No network links available.";
            linkUtilization.textContent = "Link Utilization: --";
            return;
        }

        const link = selectedLinks[0];
        const bandwidth = Number(link.data("bandwidth"));

        if (!Number.isFinite(bandwidth) || bandwidth <= 0) {
            congestionStatus.textContent = "Please set a valid link bandwidth first.";
            linkUtilization.textContent = "Link Utilization: --";
            return;
        }

        const utilization = (traffic / bandwidth) * 100;

        linkUtilization.textContent =
            "Link Utilization: " + utilization.toFixed(2) + "%";

        if (utilization >= 90) {
            congestionStatus.textContent = "High congestion detected!";
        } else if (utilization >= 70) {
            congestionStatus.textContent = "Warning: Link is approaching congestion.";
        } else {
            congestionStatus.textContent = "Network traffic is normal.";
        }
    });
}




    // ==========================================
    // INITIALIZE DASHBOARD
    // ==========================================

    populateDeviceDropdowns();
    updateStatistics();
    updateMonitoring();

setInterval(updateMonitoring, 1000);
detectCongestion();
// REPORT TEST COUNTERS
let tcpTests = 0;
let udpTests = 0;
let successfulTests = 0;

    // TCP / UDP SOCKET COMMUNICATION

    const sendMessageButton = document.getElementById("sendMessage");

    sendMessageButton.addEventListener("click", async () => {
        const protocol = document.getElementById("protocol").value;
        const message = document.getElementById("messageData").value.trim();
        const sender = document.getElementById("senderDevice").value;
const receiver = document.getElementById("receiverDevice").value;

        const socketStatus = document.getElementById("socketStatus");
        const sentMessage = document.getElementById("sentMessage");
        const receivedMessage = document.getElementById("receivedMessage");

        if (!message) {
            socketStatus.textContent = "Please enter a message first.";
            return;
        }
        if (!sender || !receiver) {
    socketStatus.textContent = "Please select sender and receiver.";
    return;
}

if (sender === receiver) {
    socketStatus.textContent = "Sender and receiver must be different.";
    return;
}
// Find the message route
const messagePath = findMessagePath(sender, receiver);

if (!messagePath) {
    socketStatus.textContent =
        "No connected route found between sender and receiver.";
    return;
}

const routeNames = messagePath.map(id =>
    cy.getElementById(id).data("label")
);

socketStatus.textContent =
    "Route found: " + routeNames.join(" → ");

        socketStatus.textContent = "Sending message...";
        document.getElementById("chatProtocol").textContent = protocol;

document.getElementById("chatEmpty").style.display = "none";
        sentMessage.textContent = "Sent Message: " + message;
        receivedMessage.textContent = "Received Message: --";

        try {
            // Animate message travelling through the network
socketStatus.textContent = "Message travelling through network...";

await animateMessage(messagePath, message);
            const response = await fetch("http://127.0.0.1:5000/api/send-message", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    protocol: protocol,
                    message: message
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Communication failed.");
            }
      if (protocol === "TCP") {
    tcpTests++;
} else if (protocol === "UDP") {
    udpTests++;
}

successfulTests++;
            socketStatus.textContent = protocol + " communication successful!";
            receivedMessage.textContent = "Received Message: " + result.received;

        } catch (error) {
            socketStatus.textContent = "Error: " + error.message;
        }
    });

    // NETWORK REPORT GENERATION

    const generateReportButton = document.getElementById("generateReport");

    generateReportButton.addEventListener("click", () => {

        // Network statistics
        document.getElementById("reportDevices").textContent =
            cy.nodes().length;

        document.getElementById("reportLinks").textContent =
            cy.edges().length;

        // Monitoring statistics
        document.getElementById("reportLatency").textContent =
            document.getElementById("averageLatency").textContent;

        document.getElementById("reportPacketLoss").textContent =
            document.getElementById("averagePacketLoss").textContent;

        // Communication statistics
        document.getElementById("reportTCP").textContent = tcpTests;
        document.getElementById("reportUDP").textContent = udpTests;
        document.getElementById("reportSuccess").textContent =
            successfulTests;

        // Congestion information
        document.getElementById("reportCongestion").textContent =
            document.getElementById("congestionStatus").textContent;

        alert("Network report generated successfully!");
    });


});
