import React, { useEffect, useState } from "react";
import "./App.css";
import { Pie } from "react-chartjs-2";
import { QRCodeCanvas } from "qrcode.react";
import { QrReader } from "react-qr-reader";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const username = "admin";
const password = "Ih5Gn$%WlWl1";

const api = "/api/now/table/x_1910832_it_ass_0_it_assets";

function App() {

  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [scanResult, setScanResult] = useState("");

  const [form, setForm] = useState({
    asset_id: "",
    asset_name: "",
    asset_type: "laptop",
    status: "available"
  });

  /* ---------------- Dashboard Counts ---------------- */

  const totalAssets = assets.length;
  const availableAssets = assets.filter(a => a.status === "available").length;
  const assignedAssets = assets.filter(a => a.status === "assigned").length;
  const maintenanceAssets = assets.filter(a => a.status === "maintenance").length;
  const retiredAssets = assets.filter(a => a.status === "retired").length;

  /* ---------------- Chart Data ---------------- */

  const chartData = {
    labels: ["Available", "Assigned", "Maintenance", "Retired"],
    datasets: [
      {
        label: "Asset Status",
        data: [
          availableAssets,
          assignedAssets,
          maintenanceAssets,
          retiredAssets
        ],
        backgroundColor: [
          "#4CAF50",
          "#FF9800",
          "#F44336",
          "#9E9E9E"
        ]
      }
    ]
  };

  /* ---------------- Fetch Assets ---------------- */

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {

    const response = await fetch(api, {
      headers: {
        Accept: "application/json",
        Authorization: "Basic " + btoa(username + ":" + password)
      }
    });

    const data = await response.json();
    setAssets(data.result);

  };

  /* ---------------- Form Change ---------------- */

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  /* ---------------- Add / Update Asset ---------------- */

  const addAsset = async (e) => {

    e.preventDefault();

    if (editingId) {

      await fetch(`${api}/${editingId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Basic " + btoa(username + ":" + password)
        },
        body: JSON.stringify(form)
      });

      setEditingId(null);

    } else {

      await fetch(api, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Basic " + btoa(username + ":" + password)
        },
        body: JSON.stringify(form)
      });

    }

    fetchAssets();

    setForm({
      asset_id: "",
      asset_name: "",
      asset_type: "laptop",
      status: "available"
    });

  };

  /* ---------------- Edit Asset ---------------- */

  const editAsset = (asset) => {

    setForm({
      asset_id: asset.asset_id,
      asset_name: asset.asset_name,
      asset_type: asset.asset_type,
      status: asset.status
    });

    setEditingId(asset.sys_id);

  };

  /* ---------------- Delete Asset ---------------- */

  const deleteAsset = async (sys_id) => {

    try {

      const response = await fetch(`${api}/${sys_id}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: "Basic " + btoa(username + ":" + password)
        }
      });

      if (!response.ok) {
        throw new Error("Delete failed");
      }

      fetchAssets();

    } catch (error) {

      console.error(error);
      alert("Delete failed. Check console.");

    }

  };

  /* ---------------- Filter Search ---------------- */

  const filteredAssets = assets.filter((asset) =>
    asset.asset_name?.toLowerCase().includes(search.toLowerCase()) ||
    asset.asset_id?.toLowerCase().includes(search.toLowerCase())
  );

  /* ---------------- UI ---------------- */

  return (

    <div className="container">

      <h1>IT Asset Tracking Dashboard</h1>

      {/* Dashboard Cards */}

      <div className="dashboard-cards">

        <div className="card total">
          <h3>Total Assets</h3>
          <p>{totalAssets}</p>
        </div>

        <div className="card available">
          <h3>Available</h3>
          <p>{availableAssets}</p>
        </div>

        <div className="card assigned">
          <h3>Assigned</h3>
          <p>{assignedAssets}</p>
        </div>

        <div className="card maintenance">
          <h3>Maintenance</h3>
          <p>{maintenanceAssets}</p>
        </div>

        <div className="card retired">
          <h3>Retired</h3>
          <p>{retiredAssets}</p>
        </div>

      </div>

      {/* Pie Chart */}

      <div style={{ width: "400px", margin: "30px auto" }}>
        <Pie data={chartData} />
      </div>

      {/* QR Scanner */}

      <div style={{ width: "300px", margin: "20px auto" }}>

        <h3>Scan Asset QR Code</h3>

        <QrReader
          constraints={{ facingMode: "environment" }}
          onResult={(result, error) => {

            if (!!result) {

              const scannedText = result?.text;

              setScanResult(scannedText);
              setSearch(scannedText);

            }

          }}
          style={{ width: "100%" }}
        />

      </div>

      {/* Form */}

      <form onSubmit={addAsset} className="form">

        <input
          name="asset_id"
          placeholder="Asset ID"
          value={form.asset_id}
          onChange={handleChange}
          required
        />

        <input
          name="asset_name"
          placeholder="Asset Name"
          value={form.asset_name}
          onChange={handleChange}
          required
        />

        <select name="asset_type" value={form.asset_type} onChange={handleChange}>
          <option value="laptop">Laptop</option>
          <option value="desktop">Desktop</option>
          <option value="monitor">Monitor</option>
          <option value="printer">Printer</option>
          <option value="other">Other</option>
        </select>

        <select name="status" value={form.status} onChange={handleChange}>
          <option value="available">Available</option>
          <option value="assigned">Assigned</option>
          <option value="maintenance">Maintenance</option>
          <option value="retired">Retired</option>
        </select>

        <button type="submit">
          {editingId ? "Update Asset" : "Add Asset"}
        </button>

      </form>

      {/* Search */}

      <input
        type="text"
        placeholder="Search asset..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: "20px", padding: "8px", width: "300px" }}
      />

      {/* Asset Table */}

      <table>

        <thead>
          <tr>
            <th>Asset ID</th>
            <th>Name</th>
            <th>Type</th>
            <th>Status</th>
            <th>QR Code</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>

          {filteredAssets.map((asset) => (

            <tr key={asset.sys_id}>

              <td>{asset.asset_id}</td>
              <td>{asset.asset_name}</td>
              <td>{asset.asset_type}</td>

              <td className={`status-${asset.status}`}>
                {asset.status}
              </td>

              <td>

              <QRCodeCanvas
                value={`Asset ID: ${asset.asset_id}
              Name: ${asset.asset_name}
              Type: ${asset.asset_type}
              Status: ${asset.status}`}
                size={90}
              />
                
              </td>

              <td>

                <button
                  className="edit"
                  onClick={() => editAsset(asset)}
                  style={{ marginRight: "10px" }}
                >
                  Edit
                </button>

                <button
                  className="delete"
                  onClick={() => deleteAsset(asset.sys_id)}
                >
                  Delete
                </button>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}

export default App;