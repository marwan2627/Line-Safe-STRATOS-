
import React, { useState } from "react";
import {
  addDoc,
  collection,
  serverTimestamp
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL
} from "firebase/storage";
import { auth, db, storage } from "../firebase";

function WorkerInspectionReports({ photos = [] }) {
  const [form, setForm] = useState({
    reportId: "",
    assignmentId: "",
    lineId: "",
    inspectionDate: new Date().toISOString().slice(0, 10),
    findings: "",
    faults: "",
    riskLevel: "Low",
    recommendedActions: ""
  });

  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const togglePhoto = (photoId) => {
    setSelectedPhotos((previous) =>
      previous.includes(photoId)
        ? previous.filter((id) => id !== photoId)
        : [...previous, photoId]
    );
  };

  const uploadPhoto = async (photo, reportDocumentId, index) => {
    if (!photo.image) {
      throw new Error("One selected photo has no image data.");
    }

    const response = await fetch(photo.image);
    const blob = await response.blob();

    const photoRef = ref(
      storage,
      `inspectionReports/${reportDocumentId}/photo-${index + 1}.jpg`
    );

    await uploadBytes(photoRef, blob, {
      contentType: "image/jpeg"
    });

    return getDownloadURL(photoRef);
  };

  const submitReport = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    const worker = auth.currentUser;

    if (!worker) {
      setError("Please log in again before submitting a report.");
      return;
    }

    if (!form.findings.trim()) {
      setError("Please enter the inspection findings.");
      return;
    }

    setSubmitting(true);

    try {
      const selectedPhotoRecords = photos.filter((photo) =>
        selectedPhotos.includes(photo.id)
      );

      const reportReference = await addDoc(
        collection(db, "inspectionReports"),
        {
          reportId:
            form.reportId.trim() ||
            `RPT-${Date.now()}`,
          assignmentId: form.assignmentId.trim(),
          lineId: form.lineId.trim(),
          inspectionDate: form.inspectionDate,
          findings: form.findings.trim(),
          faults: form.faults.trim(),
          riskLevel: form.riskLevel,
          recommendedActions: form.recommendedActions.trim(),
          status: "Pending",
          workerId: worker.uid,
          workerName:
            worker.displayName || worker.email || "Worker",
          workerEmail: worker.email || "",
          photoUrls: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }
      );

      const photoUrls = [];

      for (let index = 0; index < selectedPhotoRecords.length; index++) {
        const url = await uploadPhoto(
          selectedPhotoRecords[index],
          reportReference.id,
          index
        );
        photoUrls.push(url);
      }

      const { updateDoc, doc } = await import("firebase/firestore");

      await updateDoc(
        reportReference,
        {
          photoUrls,
          photoCount: photoUrls.length
        }
      );

      setForm({
        reportId: "",
        assignmentId: "",
        lineId: "",
        inspectionDate: new Date().toISOString().slice(0, 10),
        findings: "",
        faults: "",
        riskLevel: "Low",
        recommendedActions: ""
      });

      setSelectedPhotos([]);
      setMessage("Inspection report submitted successfully!");
    } catch (submitError) {
      console.error("Report submission failed:", submitError);
      setError(
        submitError.message ||
        "Unable to submit the inspection report. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 950, margin: "0 auto" }}>
      <h1>Submit Inspection Report</h1>
      <p>Record your site inspection findings for Admin review.</p>

      <form
        onSubmit={submitReport}
        style={{
          background: "#fff",
          padding: 24,
          borderRadius: 14,
          border: "1px solid #e5eaf2",
          display: "grid",
          gap: 16
        }}
      >
        <label>
          Report ID (optional)
          <input
            name="reportId"
            value={form.reportId}
            onChange={updateField}
            placeholder="Automatically generated if blank"
            style={inputStyle}
          />
        </label>

        <label>
          Assignment ID
          <input
            name="assignmentId"
            value={form.assignmentId}
            onChange={updateField}
            placeholder="Enter your assignment ID"
            style={inputStyle}
          />
        </label>

        <label>
          Transmission Line ID
          <input
            name="lineId"
            value={form.lineId}
            onChange={updateField}
            placeholder="Enter the inspected line ID"
            style={inputStyle}
          />
        </label>

        <label>
          Inspection Date
          <input
            type="date"
            name="inspectionDate"
            value={form.inspectionDate}
            onChange={updateField}
            required
            style={inputStyle}
          />
        </label>

        <label>
          Inspection Findings
          <textarea
            name="findings"
            value={form.findings}
            onChange={updateField}
            required
            rows={4}
            placeholder="Describe what you observed..."
            style={inputStyle}
          />
        </label>

        <label>
          Faults Identified
          <textarea
            name="faults"
            value={form.faults}
            onChange={updateField}
            rows={3}
            placeholder="Describe any faults found..."
            style={inputStyle}
          />
        </label>

        <label>
          Risk Level
          <select
            name="riskLevel"
            value={form.riskLevel}
            onChange={updateField}
            style={inputStyle}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
        </label>

        <label>
          Recommended Actions
          <textarea
            name="recommendedActions"
            value={form.recommendedActions}
            onChange={updateField}
            rows={3}
            placeholder="Describe the recommended actions..."
            style={inputStyle}
          />
        </label>

        <div>
          <h3>Attach Inspection Photos</h3>
          <p>Select photos from your existing Photo Gallery.</p>

          {photos.length === 0 ? (
            <p>No captured photos available. Capture photos from the Photos page first.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))",
                gap: 12
              }}
            >
              {photos.map((photo) => (
                <label
                  key={photo.id}
                  style={{
                    border: selectedPhotos.includes(photo.id)
                      ? "2px solid #2875df"
                      : "1px solid #ddd",
                    padding: 8,
                    borderRadius: 8,
                    cursor: "pointer"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedPhotos.includes(photo.id)}
                    onChange={() => togglePhoto(photo.id)}
                  />
                  {photo.image && (
                    <img
                      src={photo.image}
                      alt="Inspection"
                      style={{
                        width: "100%",
                        height: 100,
                        objectFit: "cover",
                        marginTop: 5
                      }}
                    />
                  )}
                  <small>{photo.createdAt}</small>
                </label>
              ))}
            </div>
          )}
        </div>

        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        {message && <p style={{ color: "#18794e" }}>{message}</p>}

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "13px 20px",
            border: 0,
            borderRadius: 8,
            background: "#2469c8",
            color: "#fff",
            fontWeight: 700,
            cursor: submitting ? "not-allowed" : "pointer"
          }}
        >
          {submitting ? "Submitting Report..." : "Submit Inspection Report"}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box",
  padding: 11,
  marginTop: 7,
  border: "1px solid #ccd4e0",
  borderRadius: 7,
  fontSize: 14
};

export default WorkerInspectionReports;
