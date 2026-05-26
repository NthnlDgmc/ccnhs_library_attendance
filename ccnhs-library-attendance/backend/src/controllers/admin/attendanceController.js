import attendanceModel from '../../models/admin/attendanceModel.js';

const attendanceController = {
    getAttendance: async (req, res) => {
        try {
            const { search, year, strand } = req.query;
            
            const filters = {
                search: search || '',
                year: year || '',
                strand: strand || ''
            };
            
            const attendance = await attendanceModel.getAllAttendance(filters);
            const uniqueYears = await attendanceModel.getUniqueYears();
            const uniqueStrands = await attendanceModel.getUniqueStrands();
            
            res.json({
                success: true,
                data: attendance,
                filters: {
                    years: uniqueYears,
                    strands: uniqueStrands
                }
            });
        } catch (error) {
            console.error('Error fetching attendance:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to fetch attendance records' 
            });
        }
    },
    
    getTodayAttendance: async (req, res) => {
        try {
            const attendance = await attendanceModel.getTodayAttendance();
            
            const formattedData = attendance.map(record => ({
                id: record.id,
                studentId: record.id_number,
                name: `${record.first_name} ${record.last_name}`,
                year: record.year_level,
                strand: record.strand,
                date: record.date,
                timeIn: record.time_in,
                status: 'IN'
            }));
            
            res.json({
                success: true,
                data: formattedData
            });
        } catch (error) {
            console.error('Error fetching today\'s attendance:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to fetch today\'s attendance records' 
            });
        }
    },
    
    getAttendanceStats: async (req, res) => {
        try {
            const mostVisitedStrand = await attendanceModel.getMostVisitedStrand();
            const topStudentVisitor = await attendanceModel.getTopStudentVisitor();
            const studentsToday = await attendanceModel.getStudentsTodayCount();
            
            res.json({
                success: true,
                data: {
                    mostVisitedStrand: mostVisitedStrand || { strand: '—', count: 0 },
                    topStudentVisitor: topStudentVisitor || { name: '—', visits: 0 },
                    studentsToday: studentsToday || 0
                }
            });
        } catch (error) {
            console.error('Error fetching attendance stats:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to fetch attendance statistics' 
            });
        }
    },
    
    searchStudent: async (req, res) => {
        try {
            const { id } = req.params;
            const student = await attendanceModel.searchStudentById(id);
            
            if (!student) {
                return res.status(404).json({ 
                    success: false, 
                    error: 'Student not found' 
                });
            }
            
            res.json({
                success: true,
                data: student
            });
        } catch (error) {
            console.error('Error searching student:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to search student' 
            });
        }
    },
    
    createAttendance: async (req, res) => {
        try {
            const { id_number, first_name, last_name, year_level, strand } = req.body;
            
            if (!id_number || !first_name || !last_name) {
                return res.status(400).json({ 
                    success: false, 
                    error: 'Missing required fields' 
                });
            }
            
            const alreadyCheckedIn = await attendanceModel.checkTodayAttendance(id_number);
            
            if (alreadyCheckedIn) {
                return res.status(400).json({
                    success: false,
                    error: 'Student already checked in today'
                });
            }
            
            const attendanceId = await attendanceModel.createAttendance({
                id_number,
                first_name,
                last_name,
                year_level: year_level || null,
                strand: strand || null,
                date: new Date().toISOString().split('T')[0],
                time_in: new Date().toLocaleTimeString('en-US', { hour12: false })
            });
            
            res.status(201).json({
                success: true,
                message: 'Attendance recorded successfully',
                data: { id: attendanceId }
            });
        } catch (error) {
            console.error('Error creating attendance:', error);
            res.status(500).json({ 
                success: false, 
                error: 'Failed to record attendance' 
            });
        }
    },
    
    deleteAttendance: async (req, res) => {
        try {
            const { id } = req.params;
            
            const result = await attendanceModel.deleteAttendance(id);
            
            if (result.affectedRows === 1) {
                res.json({
                    success: true,
                    message: 'Attendance record deleted successfully'
                });
                return;
            } else {
                res.status(404).json({ 
                    success: false, 
                    error: 'Attendance record not found' 
                });
                return;
            }
        } catch (error) {
            console.error('Error deleting attendance:', error);
            res.status(500).json({ 
                success: false, 
                error: `Error: ${error.message}` 
            });
        }
    }
};

export default attendanceController;