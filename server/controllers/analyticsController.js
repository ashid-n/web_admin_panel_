exports.getStats = async (req, res) => {
    const stats = {
        attendance: [
            { name: 'CS', attendance: 85 },
            { name: 'Eng', attendance: 78 }
        ],
        students: 2500,
        faculty: 150
    };
    res.status(200).json(stats);
};
