const supabase = require('../config/supabase');

exports.uploadImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const file = req.file;
        const fileExt = file.originalname.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `posters/${fileName}`;

        // Attempt upload directly
        const { error: uploadError } = await supabase.storage
            .from('event-posters')
            .upload(filePath, file.buffer, {
                contentType: file.mimetype,
                upsert: false
            });

        if (uploadError) {
            // Detailed instructions if bucket issue
            if (uploadError.message.includes('bucket not found') || uploadError.message.includes('Bucket not found')) {
                return res.status(404).json({ 
                    error: 'Storage bucket "event-posters" not found.',
                    instruction: 'Please go to your Supabase Dashboard -> Storage -> Create New Bucket named "event-posters" and set it to PUBLIC.'
                });
            }
            if (uploadError.status === 403 || uploadError.message.includes('row-level security')) {
                return res.status(403).json({
                    error: 'Permission denied for upload.',
                    instruction: 'In Supabase Dashboard, go to Storage -> "event-posters" bucket -> Policies. Add a policy for "INSERT" to allow "ANONYMOUS" or "AUTHENTICATED" users.'
                });
            }
            throw uploadError;
        }

        // 3. Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('event-posters')
            .getPublicUrl(filePath);

        res.status(200).json({ url: publicUrl });
    } catch (error) {
        console.error('Upload implementation error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

