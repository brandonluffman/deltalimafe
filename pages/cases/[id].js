import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";

export default function CasePage() {
  const router = useRouter();
  const { id } = router.query;
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchCase = async () => {
      try {
        const res = await fetch(`https://deltalimanlp.onrender.com/cases/${id}`);
        const data = await res.json();
        setCaseData(data);
      } catch (err) {
        console.error(err);
        alert("Error fetching case data");
      } finally {
        setLoading(false);
      }
    };
    fetchCase();
  }, [id]);

  if (loading) return <p className="loading">Loading case details...</p>;
  if (!caseData) return <p className="error">Case not found.</p>;

  return (
    <>
      <Head>
        <title>Case {id} - Legal NLP Dashboard</title>
      </Head>

      <div className="case-page">
        <button className="back-btn" onClick={() => router.back()}>
          ← Back
        </button>

        <div className="card single-case">
          <h1 className="case-title">Case {caseData.case_id}</h1>

          <div className="case-section">
            <h2>Summary</h2>
            <p>{caseData.summary || "No summary available."}</p>
          </div>

          <div className="case-section">
            <h2>Participants</h2>
            <p>{(caseData.participants || []).join(", ") || "None"}</p>
          </div>

          <div className="case-section">
            <h2>Teams</h2>
            <p>{(caseData.teams || []).join(", ") || "None"}</p>
          </div>

         <div className="case-section">
            <h2>Emails</h2>
                <p><span className="label">Emails:</span> {caseData.emails || 0}</p>
          </div>

          {/* <div className="case-section">
            <h2>Emails</h2>
            {caseData.emails && caseData.emails.length > 0 ? (
              <ul className="email-list">
                {caseData.emails.map((email, i) => (
                  <li key={i} className="email-item">{email}</li>
                ))}
              </ul>
            ) : (
              <p>No emails found for this case.</p>
            )}
          </div> */}
        </div>
      </div>
    </>
  );
}
