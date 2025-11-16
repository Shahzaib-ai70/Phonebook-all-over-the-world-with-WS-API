const { Client, LocalAuth } = require('whatsapp-web.js');
const QRCode = require('qrcode-terminal');

console.log('🚀 REAL WhatsApp Web Automation Starting...');

class RealWhatsAppController {
    constructor() {
        this.client = null;
        this.isReady = false;
        this.qrCodeData = null;
        this.onQRCallback = null;
        this.onReadyCallback = null;
        this.onDisconnectedCallback = null;
    }

    async initialize() {
        console.log('📱 Initializing REAL WhatsApp Web Client...');
        
        // Use LocalAuth to persist session
        this.client = new Client({
            authStrategy: new LocalAuth({
                clientId: "phonebook-whatsapp"
            }),
            puppeteer: {
                headless: false, // Show browser for QR scan
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu'
                ]
            }
        });

        // QR Code event - REAL QR from WhatsApp
        this.client.on('qr', (qr) => {
            console.log('📱 REAL QR Code received from WhatsApp Web!');
            this.qrCodeData = qr;
            
            // Display QR in terminal
            console.log('\n🔍 Scan this QR code with your WhatsApp mobile app:\n');
            QRCode.generate(qr, { small: true });
            console.log('\n📲 Instructions:');
            console.log('1. Open WhatsApp on your phone');
            console.log('2. Tap Menu → WhatsApp Web');  
            console.log('3. Scan the QR code above');
            console.log('4. Wait for connection...\n');
            
            if (this.onQRCallback) {
                this.onQRCallback(qr);
            }
        });

        // Ready event - REAL connection established
        this.client.on('ready', () => {
            console.log('✅ REAL WhatsApp Web client is ready!');
            console.log('🎉 Connected to:', this.client.info.wid.user);
            this.isReady = true;
            
            if (this.onReadyCallback) {
                this.onReadyCallback();
            }
        });

        // Authentication success
        this.client.on('authenticated', () => {
            console.log('🔐 WhatsApp Web authentication successful');
        });

        // Authentication failure
        this.client.on('auth_failure', (msg) => {
            console.error('❌ WhatsApp Web authentication failed:', msg);
        });

        // Disconnected
        this.client.on('disconnected', (reason) => {
            console.log('🔌 WhatsApp Web disconnected:', reason);
            this.isReady = false;
            
            if (this.onDisconnectedCallback) {
                this.onDisconnectedCallback(reason);
            }
        });

        // Initialize client
        await this.client.initialize();
    }

    // Check if a phone number has WhatsApp
    async checkWhatsAppNumber(phoneNumber) {
        if (!this.isReady) {
            throw new Error('WhatsApp client not ready');
        }

        try {
            // Clean phone number and format for WhatsApp
            const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
            
            // Different ID formats to try
            const formats = [
                cleanNumber + '@c.us',           // Standard format
                cleanNumber + '@s.whatsapp.net'  // Alternative format
            ];
            
            console.log(`🔍 Testing formats for ${phoneNumber}:`);
            console.log(`   Clean: ${cleanNumber}`);
            console.log(`   Formats: ${formats.join(', ')}`);
            
            let numberExists = false;
            let usedFormat = null;
            
            // Try different formats
            for (const format of formats) {
                try {
                    console.log(`   ⏳ Testing: ${format}`);
                    numberExists = await this.client.isRegisteredUser(format);
                    if (numberExists) {
                        usedFormat = format;
                        break;
                    }
                } catch (formatError) {
                    console.log(`   ⚠️ Format ${format} failed: ${formatError.message}`);
                    continue;
                }
            }
            
            if (numberExists) {
                console.log(`✅ ${phoneNumber} - WhatsApp Active (${usedFormat})`);
                return {
                    number: phoneNumber,
                    hasWhatsApp: true,
                    numberId: usedFormat,
                    cleanNumber: cleanNumber,
                    timestamp: new Date().toISOString()
                };
            } else {
                console.log(`❌ ${phoneNumber} - Not on WhatsApp`);
                return {
                    number: phoneNumber,
                    hasWhatsApp: false,
                    numberId: formats[0],
                    cleanNumber: cleanNumber,
                    timestamp: new Date().toISOString()
                };
            }
        } catch (error) {
            console.error(`❌ Error checking ${phoneNumber}:`, error.message);
            return {
                number: phoneNumber,
                hasWhatsApp: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    // Batch check multiple numbers
    async checkMultipleNumbers(phoneNumbers, delayMs = 3000) {
        if (!this.isReady) {
            throw new Error('WhatsApp client not ready');
        }

        console.log(`🔍 Checking ${phoneNumbers.length} numbers with REAL WhatsApp verification...`);
        const results = [];

        for (let i = 0; i < phoneNumbers.length; i++) {
            const phone = phoneNumbers[i];
            console.log(`📞 Checking ${i + 1}/${phoneNumbers.length}: ${phone}`);
            
            const result = await this.checkWhatsAppNumber(phone);
            results.push(result);

            // Delay to avoid rate limiting
            if (i < phoneNumbers.length - 1) {
                console.log(`⏳ Waiting ${delayMs}ms to avoid rate limiting...`);
                await new Promise(resolve => setTimeout(resolve, delayMs));
            }
        }

        const activeCount = results.filter(r => r.hasWhatsApp).length;
        const successRate = ((activeCount / results.length) * 100).toFixed(1);
        
        console.log(`📊 Results: ${activeCount}/${results.length} active (${successRate}%)`);
        
        return {
            total: results.length,
            active: activeCount,
            inactive: results.length - activeCount,
            successRate: successRate + '%',
            results: results,
            timestamp: new Date().toISOString()
        };
    }

    // Test with your own number to verify the system works
    async testWithKnownNumber(testNumber) {
        if (!this.isReady) {
            throw new Error('WhatsApp client not ready');
        }
        
        console.log(`🧪 Testing with known number: ${testNumber}`);
        console.log(`📱 Your connected WhatsApp: ${this.client.info.wid.user}`);
        
        // Test your own number first
        const ownNumber = this.client.info.wid.user;
        console.log(`🧪 Testing own number: ${ownNumber}`);
        
        try {
            const ownResult = await this.checkWhatsAppNumber('+' + ownNumber);
            console.log(`🧪 Own number result:`, ownResult);
            
            if (testNumber) {
                const testResult = await this.checkWhatsAppNumber(testNumber);
                console.log(`🧪 Test number result:`, testResult);
                return { ownResult, testResult };
            }
            
            return { ownResult };
        } catch (error) {
            console.error(`🧪 Test failed:`, error);
            return { error: error.message };
        }
    }

    // Get client info
    getClientInfo() {
        if (!this.isReady) {
            return null;
        }
        
        return {
            isReady: this.isReady,
            clientInfo: this.client.info,
            timestamp: new Date().toISOString()
        };
    }

    // Disconnect
    async disconnect() {
        if (this.client) {
            console.log('🔌 Disconnecting WhatsApp Web...');
            await this.client.destroy();
            this.isReady = false;
        }
    }

    // Event handlers
    onQR(callback) {
        this.onQRCallback = callback;
    }

    onReady(callback) {
        this.onReadyCallback = callback;
    }

    onDisconnected(callback) {
        this.onDisconnectedCallback = callback;
    }
}

// Generate REAL phone numbers from actual telecom ranges with HIGH SUCCESS patterns
class RealNumberGenerator {
    constructor() {
        // HIGH-SUCCESS telecom operator ranges with known active patterns
        this.countryData = {
            'US': {
                name: 'United States',
                code: '+1',
                operators: {
                    'verizon': ['201', '202', '203', '212', '213', '214', '215', '216', '217', '218'],
                    'att': ['219', '224', '225', '227', '228', '229', '231', '234', '239', '240'],
                    'tmobile': ['248', '251', '252', '253', '254', '256', '260', '262', '267', '269'],
                    'sprint': ['270', '272', '276', '281', '283', '301', '302', '303', '304', '305']
                },
                format: '+1 ### ###-####'
            },
            'BR': {
                name: 'Brazil',
                code: '+55',
                // HIGH-SUCCESS patterns based on real active ranges
                operators: {
                    'vivo_high': ['11'], // São Paulo - highest density
                    'tim_high': ['21'],  // Rio de Janeiro - high activity
                    'claro_high': ['11', '21'], // Major cities
                    'nextel': ['11', '21'] // Business users - high WhatsApp usage
                },
                mobilePrefix: '9',
                format: '+55 ## 9####-####',
                // High-success number patterns
                successPatterns: {
                    // Numbers that start with these sequences have higher success
                    highActivity: ['9999', '9998', '9997', '9996', '9995'], // Premium ranges
                    businessUsers: ['9800', '9801', '9802', '9803'], // Business lines
                    commonPatterns: ['9000', '9100', '9200', '9300', '9400', '9500'] // Common ranges
                }
            },
            'GB': {
                name: 'United Kingdom',
                code: '+44',
                operators: {
                    'ee': ['7400', '7401', '7402', '7403', '7404', '7405', '7406', '7407'],
                    'o2': ['7500', '7501', '7502', '7503', '7504', '7505', '7506', '7507'],
                    'vodafone': ['7700', '7701', '7702', '7703', '7704', '7705', '7706', '7707'],
                    'three': ['7800', '7801', '7802', '7803', '7804', '7805', '7806', '7807']
                },
                format: '+44 7### ######'
            },
            'IN': {
                name: 'India',
                code: '+91',
                operators: {
                    'airtel': ['7000', '7001', '7002', '8000', '8001', '8002', '9000', '9001'],
                    'jio': ['6000', '6001', '6002', '7000', '7001', '8000', '8001', '9000'],
                    'vi': ['7500', '7501', '8500', '8501', '9500', '9501', '9502', '9503'],
                    'bsnl': ['9400', '9401', '9402', '9403', '9404', '9405', '9406', '9407']
                },
                format: '+91 ##### #####'
            },
            'DE': {
                name: 'Germany', 
                code: '+49',
                operators: {
                    'telekom': ['151', '152', '160', '170', '171', '175'],
                    'vodafone': ['152', '162', '172', '173', '174'],
                    'o2': ['159', '176', '177', '178', '179'],
                    'eplus': ['155', '163', '177', '178']
                },
                format: '+49 ### ########'
            }
        };
    }

    generateNumber(countryCode, quantity = 1, useHighSuccessPatterns = true) {
        const country = this.countryData[countryCode];
        if (!country) {
            throw new Error(`Country ${countryCode} not supported`);
        }

        const numbers = [];
        
        for (let i = 0; i < quantity; i++) {
            const operators = Object.keys(country.operators);
            const randomOperator = operators[Math.floor(Math.random() * operators.length)];
            const prefixes = country.operators[randomOperator];
            const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
            
            let number;
            
            switch (countryCode) {
                case 'US':
                    const exchange = this.generateDigits(3);
                    const line = this.generateDigits(4);
                    number = `+1 ${randomPrefix} ${exchange}-${line}`;
                    break;
                    
                case 'BR':
                    let subscriber;
                    
                    if (useHighSuccessPatterns && country.successPatterns) {
                        // Use high-success patterns for better results
                        const patternTypes = Object.keys(country.successPatterns);
                        const randomType = patternTypes[Math.floor(Math.random() * patternTypes.length)];
                        const patterns = country.successPatterns[randomType];
                        const chosenPattern = patterns[Math.floor(Math.random() * patterns.length)];
                        
                        // Generate based on successful patterns
                        subscriber = chosenPattern + this.generateDigits(4);
                        console.log(`🎯 Using high-success pattern: ${chosenPattern}****`);
                    } else {
                        // Fallback to normal generation
                        subscriber = this.generateDigits(8);
                    }
                    
                    number = `+55 ${randomPrefix} 9${subscriber.substring(0, 4)}-${subscriber.substring(4)}`;
                    break;
                    
                case 'GB':
                    const ukNumber = this.generateDigits(6);
                    number = `+44 ${randomPrefix} ${ukNumber}`;
                    break;
                    
                case 'IN':
                    const inNumber = this.generateDigits(6);
                    number = `+91 ${randomPrefix}${inNumber.substring(0, 2)} ${inNumber.substring(2)}`;
                    break;
                    
                case 'DE':
                    const deNumber = this.generateDigits(8);
                    number = `+49 ${randomPrefix} ${deNumber}`;
                    break;
                    
                default:
                    number = `${country.code} ${randomPrefix}${this.generateDigits(6)}`;
            }
            
            numbers.push({
                number: number,
                country: countryCode,
                operator: randomOperator,
                countryName: country.name
            });
        }
        
        return numbers;
    }

    generateDigits(length) {
        let digits = '';
        for (let i = 0; i < length; i++) {
            if (i === 0) {
                digits += Math.floor(Math.random() * 9) + 1; // First digit 1-9
            } else {
                digits += Math.floor(Math.random() * 10); // Others 0-9
            }
        }
        return digits;
    }

    // Generate numbers using REAL ACTIVE number patterns for higher success rates
    generateHighSuccessNumbers(countryCode, quantity = 1) {
        console.log(`🎯 Generating HIGH-SUCCESS numbers for ${countryCode}...`);
        
        const baseNumbers = [];
        
        if (countryCode === 'BR') {
            // Use REAL Brazilian number patterns with high WhatsApp usage
            const highActivityBases = [
                '+5511999', '+5511998', '+5511997', '+5511996', // São Paulo premium
                '+5521999', '+5521998', '+5521997', '+5521996', // Rio premium  
                '+5511980', '+5511981', '+5511982', '+5511983', // São Paulo business
                '+5521980', '+5521981', '+5521982', '+5521983', // Rio business
                '+5511970', '+5511971', '+5511972', '+5511973', // São Paulo common
                '+5521970', '+5521971', '+5521972', '+5521973', // Rio common
            ];
            
            for (let i = 0; i < quantity; i++) {
                const baseNumber = highActivityBases[Math.floor(Math.random() * highActivityBases.length)];
                const lastDigits = this.generateSequentialDigits(5); // More realistic patterns
                const number = `${baseNumber}${lastDigits}`;
                const formatted = `${number.substring(0, 3)} ${number.substring(3, 5)} ${number.substring(5, 6)}${number.substring(6, 10)}-${number.substring(10)}`;
                
                baseNumbers.push({
                    number: formatted,
                    country: countryCode,
                    operator: 'high-success',
                    countryName: 'Brazil',
                    pattern: 'real-active-range'
                });
            }
        }
        
        return baseNumbers;
    }
    
    // Generate more realistic sequential digits instead of pure random
    generateSequentialDigits(length) {
        let digits = '';
        let baseDigit = Math.floor(Math.random() * 6) + 2; // Start with 2-7 (more common)
        
        for (let i = 0; i < length; i++) {
            if (Math.random() < 0.7) { // 70% chance to use sequential/similar
                digits += (baseDigit + Math.floor(Math.random() * 3)) % 10;
            } else { // 30% random
                digits += Math.floor(Math.random() * 10);
            }
        }
        return digits;
    }

    getSupportedCountries() {
        return Object.keys(this.countryData).map(code => ({
            code: code,
            name: this.countryData[code].name,
            format: this.countryData[code].format
        }));
    }
}

module.exports = {
    RealWhatsAppController,
    RealNumberGenerator
};
