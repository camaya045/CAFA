const express = require('express')
const path = require('path')
const app = express()
const port = 5000

app.use(express.json())

// Serve everything inside "public" as static assets
app.use(express.static(path.join(__dirname, 'public')));

// Redirecting landing page to map.html
var totalVisitsSinceBoot = 0;
app.get('/', async (req, res) => {
	const visitorIp = req.ip;
	console.log(`visitor: ${visitorIp}`);
    console.log(`totalVisitsSinceBoot: ${++totalVisitsSinceBoot}`);
    return res.sendFile(path.join(__dirname, 'public', 'map.html'));
});

app.get('/dataPoints', async (req, res) => {
	console.log("Received GET Request (dataPoints)");
	try {
		res.set('Content-Type', 'text/plain');
		res.sendFile(path.join(__dirname, 'resources/total.txt'), (err) => {
			if(err) {
				res.status(500).send('Error sending dataPoints!');
			}
		});
	} catch(err) {
		res.status(500).send('Error sending dataPoints!');
	}
});

const CTA_BUS_KEY = process.env.CTA_BUS_KEY
const CTA_ENDPOINT = 'https://www.ctabustracker.com/bustime/api/v2/'
app.get('/ctaBusData', async (req, res) => {
	console.log('Received GET Request (ctaBusData)');
	const ctaBusRoutesResult = await fetch(`${CTA_ENDPOINT}/getroutes?` + new URLSearchParams({ key: CTA_BUS_KEY, format: 'json' }));
	if(!ctaBusRoutesResult.ok) {
		res.status(500).send('Error fetching cta bus routes!');
	}
	const ctaBusRoutesData = await ctaBusRoutesResult.json();
	const ctaBusRoutes = ctaBusRoutesData['bustime-response'].routes;
	const ctaBusRouteNumbers = ctaBusRoutes.map(route => route.rt);
	const ctaBusRouteBatches = [];
	for(let x = 0; x < ctaBusRouteNumbers.length; x += 10) {
		ctaBusRouteBatches.push(ctaBusRouteNumbers.slice(x, x + 10));
	}

	const allCtaBuses = await Promise.all(
		ctaBusRouteBatches.map(async ctaBusBatch => {
			const ctaBusesResult = await fetch(
				`${CTA_ENDPOINT}/getvehicles?`
				+ new URLSearchParams({ 
					key: CTA_BUS_KEY,
					format: 'json',
					rt: ctaBusBatch.join(',')
				})
			);
			const ctaBusData = await ctaBusesResult.json();
			return ctaBusData['bustime-response'].vehicle || [];
		})
	);

	try {
		res.set('Content-Type', 'application/json');
		res.send(allCtaBuses.flat());
	} catch(err) {
		res.status(500).send('Error sending cta buses!');
	}
});

app.listen(port, '::', async () => {
    console.log(`✅ Server running at http://localhost:${port}`);
});
