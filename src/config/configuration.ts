export default () => ({
	port: parseInt(process.env.PORT || '3000', 10),
	jwt: {
		secret: process.env.JWT_SECRET || 'fallback-secret',
		expiresIn: '1h'
	},
	bcrypt: {
		rounds: 10
	}
});
