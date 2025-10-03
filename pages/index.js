import Head from "next/head";
import { useState, useEffect } from "react";
import { Network } from "vis-network/standalone";
import { useRouter } from "next/router";


export default function Home() {
  const router = useRouter();
  const [outputAllCases, setOutputAllCases] = useState([]);
  const [outputSingleCase, setOutputSingleCase] = useState(null);
  const [caseId, setCaseId] = useState("");
  const [homeData, setHomeData] = useState(null);
  const [graphData, setGraphData] = useState(null);

  useEffect(() => {
  callEndpoint("/cases");
}, []);

useEffect(() => {

  if (graphData && graphData.nodes && graphData.links) {
    const container = document.getElementById("mynetwork");

    // Transform data for vis-network
    const visData = {
      nodes: graphData.nodes.map(n => ({
        id: n.id,
        label: n.id,
        shape: n.type === "Person" ? "ellipse" : n.type === "Team" ? "box" : "diamond",
        color: n.type === "Person" ? "#6EC1E4" : n.type === "Team" ? "#FFA500" : "#8BC34A",
        font: { color: "#222", size: 16, face: "Arial" },
        title: `<b>${n.type}</b><br>ID: ${n.id}`, // Tooltip
        size: n.type === "Person" ? 20 : n.type === "Team" ? 25 : 18,
      })),
      edges: graphData.links.map(l => ({
        from: l.source,
        to: l.target,
        label: l.weight ? String(l.weight) : "",
        font: { align: "middle", size: 12 },
        color: "#888",
        arrows: {
          to: { enabled: true, scaleFactor: 0.5 },
        },
        smooth: { type: "dynamic" },
      })),
    };

    const options = {
      layout: {
        hierarchical: false, // Set to true if you want a tree-like layout
        improvedLayout: true,
      },
      nodes: {
        borderWidth: 2,
        shadow: true,
      },
      edges: {
        smooth: { type: "dynamic" },
        shadow: true,
        width: 2,
      },
      physics: {
        enabled: true,
        barnesHut: {
          gravitationalConstant: -3000,
          centralGravity: 0.3,
          springLength: 150,
          springConstant: 0.04,
          damping: 0.09,
        },
        stabilization: { iterations: 250 },
      },
      interaction: {
        hover: true,
        tooltipDelay: 200,
        dragNodes: true,
        dragView: true,
        zoomView: true,
      },
    };

    new Network(container, visData, options);
  }
}, [graphData]);



  const callEndpoint = async (endpoint) => {
    try {
      // const res = await fetch(`http://0.0.0.0:8000${endpoint}`);
      const res = await fetch(`https://deltalimanlp.onrender.com${endpoint}`);

      
      const data = await res.json(); // Always JSON now

      if (endpoint === "/cases") {
        setOutputAllCases(data);
        setOutputSingleCase(null);
        setGraphData(null);
      } else if (endpoint.startsWith("/cases/")) {
        setOutputSingleCase(data);
        setOutputAllCases([]);
        setGraphData(null);
      } else if (endpoint === "/") {
        setHomeData(data);
      } else if (endpoint === "/graph/json") {  // Changed!
        setGraphData(data);
        setOutputAllCases([]);
        setOutputSingleCase(null);
      }
    } catch (err) {
      console.error(err);
      alert(`Error fetching ${endpoint}: ${err.message}`);
    }
  };

  const callPipeline = async () => {
    try {
      // const res = await fetch("http://0.0.0.0:8000/pipeline", {
      const res = await fetch("https://deltalimanlp.onrender.com/pipeline", {
        method: "POST",
      });
      const data = await res.json(); // or text() if it returns HTML
      console.log("Pipeline result:", data);
    } catch (err) {
      console.error(err);
      alert(`Error running pipeline: ${err.message}`);
    }
  };

   return (
    <>
      <Head>
        <title>Legal NLP Dashboard</title>
        <meta name="description" content="Frontend for Legal NLP API" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="dashboard">
        <h1 className="title">⚖️ Legal NLP Dashboard</h1>

        {/* Action Buttons */}
        <div className="button-group">
          {/* <button onClick={() => callEndpoint("/cases")}>Home</button> */}
          <button onClick={() => callEndpoint("/cases")}>All Cases</button>
          <button onClick={() => callEndpoint("/graph/json")}>Knowledge Graph</button>
          {/* <button onClick={callPipeline}>Refresh Data</button> */}

        </div>

        {/* Case Input */}
        <div className="case-input">
          <input
            type="text"
            placeholder="Enter case ID"
            value={caseId}
            onChange={(e) => setCaseId(e.target.value)}
          />
              <button
              onClick={async () => {
                const trimmedId = caseId.trim();
                if (!trimmedId) return alert("Enter a valid case ID");

                try {
                  // const res = await fetch(`http://0.0.0.0:8000/cases/${trimmedId}`);
                  const res = await fetch(`https://deltalimanlp.onrender.com/cases/${trimmedId}`);
                  if (!res.ok) {
                    alert("Case not found.");
                    setOutputSingleCase(null);
                    return;
                  }
                  const data = await res.json();
                  if (!data || Object.keys(data).length === 0) {
                    alert("Case not found.");
                    setOutputSingleCase(null);
                  } else {
                    setOutputSingleCase(data);
                    setOutputAllCases([]);
                    setGraphData(null);
                  }
                } catch (err) {
                  console.error(err);
                  alert(`Error fetching case: ${err.message}`);
                }
              }}
            >
          Fetch Case
        </button>
        </div>

        {/* Graph */}
        {graphData && (
          <div className="card">
            <h2>Knowledge Graph</h2>
            <div id="mynetwork" className="graph-container" />
          </div>
        )}

        {outputAllCases.length > 0 && (
          <div className="card">
            <h2 className="section-title">All Cases</h2>
            <div className="case-grid">
              {outputAllCases.map((c) => (
                <div
                  key={c.case_id}
                  className="case-card"
                  onClick={() => router.push(`/cases/${c.case_id}`)}
                  style={{ cursor: "pointer" }}
                >
                  <div className="case-header">
                    <span className="case-id">Case {c.case_id}</span>
                  </div>
                  <div className="case-body">
                    <p><span className="label">Summary:</span> {c.summary || "No summary"}</p>
                    <p><span className="label">Participants:</span> {(c.participants || []).join(", ") || "None"}</p>
                    <p><span className="label">Teams:</span> {(c.teams || []).join(", ") || "None"}</p>
                    <p><span className="label">Emails:</span> {c.emails || 0}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Single Case */}
        {outputSingleCase && (
          <div
            className="card single-case"
            onClick={() => router.push(`/cases/${outputSingleCase.case_id}`)}
            style={{ cursor: "pointer" }}
          >
            <h2 className="section-title">Case {outputSingleCase.case_id}</h2>
            <div className="case-body">
              <p><span className="label">Summary:</span> {outputSingleCase.summary || "No summary"}</p>
              <p><span className="label">Participants:</span> {(outputSingleCase.participants || []).join(", ") || "None"}</p>
              <p><span className="label">Teams:</span> {(outputSingleCase.teams || []).join(", ") || "None"}</p>
              <p><span className="label">Emails:</span> {outputSingleCase.emails || 0}</p>
            </div>
          </div>
        )}

      </div>
    </>
  );
}