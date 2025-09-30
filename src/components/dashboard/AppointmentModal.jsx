import { useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";
import { fetchPatients } from "../../api/patients.js";
import { fetchDoctors } from "../../api/doctors.js";
import { createAppointment } from "../../api/appointments.js";

const AppointmentModal = ({ isOpen = true, onClose, onAdded }) => {
    if (!isOpen) return null;

    const modalRef = useRef();
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState({
        patient: "",
        doctor: "",
        slotLocal: "",
    });
    const [saving, setSaving] = useState(false);

    const unwrap = (resp) => (resp?.data !== undefined ? resp.data : resp);

    // Close on clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose && onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, [onClose]);

    useEffect(() => {
        let mounted = true;
        const loadData = async () => {
            try {
                const p = await fetchPatients();
                const d = await fetchDoctors();
                if (!mounted) return;
                setPatients(unwrap(p) || []);
                setDoctors(unwrap(d) || []);
            } catch (err) {
                console.error("Failed to load patients/doctors", err);
                toast.error("Failed to load data");
            }
        };
        loadData();
        return () => (mounted = false);
    }, []);

    const handleChange = (e) =>
        setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.patient || !form.doctor || !form.slotLocal) {
            toast.error("Please fill all fields");
            return;
        }

        try {
            setSaving(true);
            const iso = new Date(form.slotLocal).toISOString();
            const payload = {
                patient: form.patient,
                doctor: form.doctor,
                slot: iso,
            };
            const res = await createAppointment(payload);
            const created = unwrap(res);
            if (!created) throw new Error("Invalid server response");
            onAdded && onAdded(created); // refresh appointments
            toast.success("Appointment created");
            onClose && onClose();
        } catch (err) {
            console.error("Error creating appointment:", err);
            toast.error(
                err?.response?.data?.message ||
                    err.message ||
                    "Failed to create appointment",
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div
                ref={modalRef}
                className="bg-white rounded-lg shadow-lg w-full max-w-md p-6"
            >
                <h2 className="text-xl font-bold mb-4">Book Appointment</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Select Patient
                        </label>
                        <select
                            name="patient"
                            value={form.patient}
                            onChange={handleChange}
                            className="border rounded px-3 py-2 w-full"
                            required
                        >
                            <option value="">-- Select Patient --</option>
                            {(patients || []).map((p) => (
                                <option
                                    key={p._id || p.id}
                                    value={p._id || p.id}
                                >
                                    {p.name} ({p.phone})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Select Doctor
                        </label>
                        <select
                            name="doctor"
                            value={form.doctor}
                            onChange={handleChange}
                            className="border rounded px-3 py-2 w-full"
                            required
                        >
                            <option value="">-- Select Doctor --</option>
                            {(doctors || []).map((d) => (
                                <option
                                    key={d._id || d.id}
                                    value={d._id || d.id}
                                >
                                    {d.name} ({d.specialization})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Date & Time
                        </label>
                        <input
                            type="datetime-local"
                            name="slotLocal"
                            value={form.slotLocal}
                            onChange={handleChange}
                            className="border rounded px-3 py-2 w-full"
                            required
                        />
                        <div className="text-xs text-gray-400 mt-1">
                            Times are local to your browser (ISO time sent to
                            server)
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded border"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-4 py-2 bg-blue-600 text-white rounded"
                        >
                            {saving ? "Saving..." : "Book"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AppointmentModal;
