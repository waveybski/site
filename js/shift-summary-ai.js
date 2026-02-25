/**
 * Shift Summary AI Generator
 * Uses OpenAI GPT API for generating professional shift summaries
 */

const SHIFT_SUMMARY_CONFIG = {
    model: 'gpt-5.2',
    maxTokens: 1024
};

// OpenAI class reference (initialized on server-side)
let OpenAIClass = null;
let openaiClient = null;

/**
 * Initialize OpenAI client (server-side only)
 * @param {Object} OpenAI - OpenAI SDK class
 */
function initializeOpenAI(OpenAI) {
    OpenAIClass = OpenAI;
    // Don't instantiate yet - wait until API key is available
    if (process.env.OPENAI_API_KEY) {
        openaiClient = new OpenAI();
    }
}

/**
 * Get or create OpenAI client
 * @returns {Object|null} OpenAI client instance
 */
function getOpenAIClient() {
    if (openaiClient) return openaiClient;
    if (OpenAIClass && process.env.OPENAI_API_KEY) {
        openaiClient = new OpenAIClass();
        return openaiClient;
    }
    return null;
}

/**
 * Generate shift summary using OpenAI API
 * @param {Object} shiftData - Structured shift log data
 * @returns {Promise<Object>} Generated summaries
 */
async function generateShiftSummary(shiftData) {
    const prompt = buildShiftPrompt(shiftData);
    
    try {
        // Server-side: Use OpenAI SDK
        const client = getOpenAIClient();
        if (client) {
            const response = await client.responses.create({
                model: SHIFT_SUMMARY_CONFIG.model,
                input: prompt
            });

            return {
                success: true,
                summary: response.output_text,
                usage: response.usage || null
            };
        }
        
        // Browser-side: Call server endpoint
        if (typeof window !== 'undefined') {
            const response = await fetch('/api/ai/shift-summary', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ shiftData })
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'API request failed');
            }

            return await response.json();
        }

        throw new Error('OpenAI client not initialized');
    } catch (error) {
        console.error('Shift summary generation failed:', error);
        return {
            success: false,
            error: error.message
        };
    }
}

/**
 * Build the prompt for shift summary generation
 * OPTIMIZED: Concise prompt for faster generation
 * @param {Object} shiftData - Shift log data
 * @returns {string} Formatted prompt
 */
function buildShiftPrompt(shiftData) {
    // Pre-process data to reduce token count
    const tasks = shiftData.tasks || [];
    const completed = tasks.filter(t => t.status === 'completed');
    const missed = tasks.filter(t => t.status === 'missed' || t.status === 'pending');
    
    const compactData = {
        staff: shiftData.staff_name,
        patient: shiftData.patient_name,
        date: shiftData.shift_date,
        completed: completed.map(t => t.task || t.name).join(', '),
        missed: missed.map(t => t.task || t.name).join(', '),
        notes: shiftData.notes || ''
    };
    
    return `Generate 2 summaries for this shift:

DATA: ${JSON.stringify(compactData)}

OUTPUT FORMAT:
SUPERVISOR: [2-3 sentences with ✓completed/❌missed tasks, status: Complete/Partial/Issues]
FAMILY: [2-3 simple sentences about care provided, no medical jargon]

Be concise. Only use provided data.`;
}

/**
 * Identify missed tasks by comparing scheduled vs completed
 * @param {Object} shiftData - Shift log data
 * @returns {Array} List of missed tasks
 */
function identifyMissedTasks(shiftData) {
    const completedTasks = new Set(
        shiftData.tasks
            .filter(t => t.status === 'completed')
            .map(t => t.task.toLowerCase())
    );
    
    return shiftData.scheduled_tasks.filter(
        scheduled => !completedTasks.has(scheduled.task.toLowerCase())
    );
}

/**
 * Determine overall shift status
 * @param {Object} shiftData - Shift log data
 * @returns {string} Status determination
 */
function determineShiftStatus(shiftData) {
    const missedTasks = identifyMissedTasks(shiftData);
    const completedCount = shiftData.tasks.filter(t => t.status === 'completed').length;
    const scheduledCount = shiftData.scheduled_tasks.length;
    
    if (missedTasks.length === 0 && completedCount === scheduledCount) {
        return 'Completed';
    } else if (missedTasks.length > 0) {
        return 'Partially Completed';
    } else {
        return 'Issues Noted';
    }
}

// Export for use in server.js or other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateShiftSummary,
        buildShiftPrompt,
        identifyMissedTasks,
        determineShiftStatus,
        initializeOpenAI,
        getOpenAIClient,
        SHIFT_SUMMARY_CONFIG
    };
}

// Browser global
if (typeof window !== 'undefined') {
    window.ShiftSummaryAI = {
        generateShiftSummary,
        identifyMissedTasks,
        determineShiftStatus
    };
}
