const baseurl = `${window.location.origin}`;

if(!('serial' in navigator)) {
	alert("web serial unsupported!\nwill redirect back to map...");
	window.location.href = `${baseurl}`;
} else
{
	console.log("nice, looks like you have webserial");
	console.log(`baseurl: ${baseurl}`);
}

if(!("geolocation" in navigator)) {
	alert("geolocation polling unsupported!\nwill redirect back to map...");
	window.location.href = `${baseurl}`;
} else {
	console.log("nice, looks like you have geolocation polling");
}

function pollLatLon(highAcc = true) {
	//this is async op!
	navigator.geolocation.getCurrentPosition(
		(position) => {
			console.log(position);
			console.log( [position.coords.latitude, position.coords.longitude] );
		},
		(error) => console.error(error.message),
		{ enableHighAccuracy: highAcc }
	);
}
pollLatLon();

const arduinoBuadRate = 9600;
async function arduino() {
	try {
		const port = await navigator.serial.requestPort();
		await port.open({ buadRate: arduinoBaudRate });
	} catch(err) {
		console.error("webserial error:", err);
		alert("web serial error!\nsomething has gone wrong...\nwill redirect back to map...");
		window.location.href = `${baseurl}`;
	}
}
arduino();
