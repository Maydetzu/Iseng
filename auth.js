// Authentication System for Spin Fortune Game
class AuthSystem {
    constructor() {
        this.users = JSON.parse(localStorage.getItem('spin_users') || '[]');
        this.currentUser = null;
        this.session = JSON.parse(localStorage.getItem('spin_session') || sessionStorage.getItem('spin_session') || 'null');
    }

    // Register new user
    async register(userData) {
        try {
            // Check if user already exists
            if (this.users.some(u => u.email === userData.email)) {
                throw new Error('Email sudah terdaftar');
            }

            // Create user object
            const user = {
                id: Date.now().toString(),
                ...userData,
                createdAt: new Date().toISOString(),
                verified: false,
                balance: 0,
                bonusSpins: 100,
                totalWins: 0,
                lastLogin: null,
                depositCount: 0,
                totalDeposit: 0,
                withdrawalCount: 0,
                totalWithdrawal: 0,
                referralCode: this.generateReferralCode(),
                referredBy: userData.referral || null,
                level: 1,
                experience: 0,
                vipPoints: 0,
                settings: {
                    notifications: true,
                    sound: true,
                    theme: 'dark'
                }
            };

            // Add bonus for referral
            if (userData.referral) {
                const referrer = this.users.find(u => u.referralCode === userData.referral);
                if (referrer) {
                    referrer.bonusSpins += 50;
                    referrer.vipPoints += 100;
                    this.updateUser(referrer);
                }
            }

            // Save user
            this.users.push(user);
            localStorage.setItem('spin_users', JSON.stringify(this.users));

            // Create session
            this.createSession(user);

            return {
                success: true,
                user: this.sanitizeUser(user),
                message: 'Pendaftaran berhasil! Bonus 100 spin sudah ditambahkan.'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Login user
    async login(email, password, rememberMe = false) {
        try {
            const user = this.users.find(u => 
                u.email === email && u.password === password
            );

            if (!user) {
                throw new Error('Email atau password salah');
            }

            // Update last login
            user.lastLogin = new Date().toISOString();
            this.updateUser(user);

            // Create session
            this.createSession(user, rememberMe);

            return {
                success: true,
                user: this.sanitizeUser(user)
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Forgot password
    async forgotPassword(email) {
        try {
            const user = this.users.find(u => u.email === email);
            if (!user) {
                throw new Error('Email tidak terdaftar');
            }

            // Generate OTP (in production, send via email/SMS)
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            localStorage.setItem(`reset_otp_${email}`, otp);
            localStorage.setItem(`reset_email`, email);

            return {
                success: true,
                message: 'Kode OTP telah dikirim ke email Anda',
                otp: otp // Remove in production - only for demo
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Reset password
    async resetPassword(email, otp, newPassword) {
        try {
            const storedOTP = localStorage.getItem(`reset_otp_${email}`);
            if (!storedOTP || storedOTP !== otp) {
                throw new Error('Kode OTP tidak valid');
            }

            const user = this.users.find(u => u.email === email);
            if (!user) {
                throw new Error('User tidak ditemukan');
            }

            // Update password
            user.password = newPassword;
            this.updateUser(user);

            // Clear OTP data
            localStorage.removeItem(`reset_otp_${email}`);
            localStorage.removeItem(`reset_email`);

            return {
                success: true,
                message: 'Password berhasil direset'
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Create session
    createSession(user, rememberMe = false) {
        const session = {
            id: user.id,
            email: user.email,
            name: user.name,
            avatar: user.avatar,
            loggedIn: true,
            timestamp: Date.now(),
            expires: Date.now() + (rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000)
        };

        if (rememberMe) {
            localStorage.setItem('spin_session', JSON.stringify(session));
        } else {
            sessionStorage.setItem('spin_session', JSON.stringify(session));
        }

        this.currentUser = user;
        this.session = session;
    }

    // Check if user is logged in
    isLoggedIn() {
        if (!this.session || !this.session.loggedIn) return false;
        
        // Check if session expired
        if (Date.now() > this.session.expires) {
            this.logout();
            return false;
        }

        return true;
    }

    // Get current user
    getCurrentUser() {
        if (!this.isLoggedIn()) return null;
        
        const user = this.users.find(u => u.id === this.session.id);
        return user ? this.sanitizeUser(user) : null;
    }

    // Update user profile
    updateProfile(userId, updates) {
        const index = this.users.findIndex(u => u.id === userId);
        if (index !== -1) {
            this.users[index] = { ...this.users[index], ...updates };
            localStorage.setItem('spin_users', JSON.stringify(this.users));
            
            if (userId === this.session?.id) {
                this.currentUser = this.users[index];
            }
            
            return true;
        }
        return false;
    }

    // Update user
    updateUser(user) {
        const index = this.users.findIndex(u => u.id === user.id);
        if (index !== -1) {
            this.users[index] = user;
            localStorage.setItem('spin_users', JSON.stringify(this.users));
        }
    }

    // Logout
    logout() {
        localStorage.removeItem('spin_session');
        sessionStorage.removeItem('spin_session');
        this.currentUser = null;
        this.session = null;
    }

    // Generate referral code
    generateReferralCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 8; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    // Sanitize user data (remove sensitive info)
    sanitizeUser(user) {
        const { password, ...sanitizedUser } = user;
        return sanitizedUser;
    }

    // Check email availability
    checkEmailAvailability(email) {
        return !this.users.some(u => u.email === email);
    }

    // Get user statistics
    getUserStats(userId) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return null;

        return {
            totalSpins: user.totalSpins || 0,
            totalWins: user.totalWins || 0,
            winRate: user.totalSpins ? ((user.totalWins || 0) / user.totalSpins * 100).toFixed(2) : 0,
            biggestWin: user.biggestWin || 0,
            currentStreak: user.currentStreak || 0,
            longestStreak: user.longestStreak || 0,
            vipLevel: this.calculateVIPLevel(user.vipPoints || 0),
            referralCount: this.users.filter(u => u.referredBy === user.referralCode).length
        };
    }

    // Calculate VIP level
    calculateVIPLevel(points) {
        if (points >= 10000) return 5;
        if (points >= 5000) return 4;
        if (points >= 2000) return 3;
        if (points >= 500) return 2;
        if (points >= 100) return 1;
        return 0;
    }

    // Add game activity
    addActivity(userId, type, data) {
        const user = this.users.find(u => u.id === userId);
        if (!user) return;

        const activity = {
            id: Date.now().toString(),
            type,
            data,
            timestamp: new Date().toISOString()
        };

        if (!user.activities) {
            user.activities = [];
        }

        user.activities.unshift(activity);
        
        // Keep only last 100 activities
        if (user.activities.length > 100) {
            user.activities = user.activities.slice(0, 100);
        }

        this.updateUser(user);
    }

    // Get leaderboard
    getLeaderboard(type = 'daily', limit = 10) {
        let sortedUsers = [...this.users];

        switch (type) {
            case 'daily':
                // Sort by today's wins (simplified)
                sortedUsers.sort((a, b) => (b.dailyWins || 0) - (a.dailyWins || 0));
                break;
            case 'weekly':
                sortedUsers.sort((a, b) => (b.weeklyWins || 0) - (a.weeklyWins || 0));
                break;
            case 'alltime':
                sortedUsers.sort((a, b) => (b.totalWins || 0) - (a.totalWins || 0));
                break;
            case 'referral':
                sortedUsers.sort((a, b) => 
                    this.users.filter(u => u.referredBy === b.referralCode).length - 
                    this.users.filter(u => u.referredBy === a.referralCode).length
                );
                break;
        }

        return sortedUsers.slice(0, limit).map(user => ({
            name: user.name,
            avatar: user.avatar,
            value: type === 'referral' 
                ? this.users.filter(u => u.referredBy === user.referralCode).length
                : user[type + 'Wins'] || user.totalWins || 0,
            rank: 0 // Will be set by frontend
        }));
    }
}

// Create global auth instance
const auth = new AuthSystem();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthSystem, auth };
}