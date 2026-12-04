import {
	LeafletMap,
	TileLayer,
	Circle,
	Canvas,
	LayerGroup
} from 'leaflet';

// the map code goes here
// https://leafletjs.com/examples/quick-start/
const chicagoCenterLoopCoordinates = [41.882081, -87.630951];
const BronzeVilleIITCoordinates = [41.831966, -87.626120];
const startingZoom = 13;

const map = new LeafletMap('map', {
	renderer: new Canvas()
}).setView(chicagoCenterLoopCoordinates, startingZoom);

new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
	maxZoom: 19,
	attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

const ctaBusCircleGroup = new LayerGroup().addTo(map);
const collectedCircleGroup = new LayerGroup().addTo(map);
const pm2_5concmass24hourmean_rawCircleGroup = new LayerGroup().addTo(map);
const pm2_5concmass24hourmean_valueCircleGroup = new LayerGroup().addTo(map);
const pm2_5concmass24hourmeanuCircleGroup = new LayerGroup().addTo(map);
const pm2_5concmass24hourmeanu_1CircleGroup = new LayerGroup().addTo(map);
const pm2_5concnum24hourmean_rawCircleGroup = new LayerGroup().addTo(map);
const pm2_5concnum24hourmean_valueCircleGroup = new LayerGroup().addTo(map);

function pm2ToColor(pm2IntegerLevel) {
	//"https://www.epa.gov/system/files/documents/2024-02/pm-naaqs-air-quality-index-fact-sheet.pdf"
	//good, 0 - 50, #00E400
	//moderate, 51 - 100, #FFFF00
	//unhealthy for sensitive groups, 101 - 150, #FF7E00
	//unhealthy, 151 - 200, #FF0000
	//very unhealthy, 201 - 300, #99004C
	//hazardous, 301+, #7E0023
	if(pm2IntegerLevel >= 0 && pm2IntegerLevel <= 50) {
		//good
		return "#00E400";
	} else if(pm2IntegerLevel >= 51 && pm2IntegerLevel <= 100) {
		//moderate
		return "#FFFF00";
	} else if(pm2IntegerLevel >= 101 && pm2IntegerLevel <= 150) {
		//unhealthy for sensitive groups
		return "#FF7E00";
	} else if(pm2IntegerLevel >= 151 && pm2IntegerLevel <= 200) {
		//unhealthy
		return "#FFFF00";
	} else if(pm2IntegerLevel >= 201 && pm2IntegerLevel <= 300) {
		//very unhealthy
		return "#99004C";
	} else if(pm2IntegerLevel >= 301) {
		//hazardous
		return "#7E0023";
	}
	return "#FFFFFF";
}

async function fetchOpenAirChicagoData(booleanFetchHourlyOtherwiseDaily = true) {
	try {
		//hourly aggregations
		//"https://data.cityofchicago.org/Health-Human-Services/Open-Air-Chicago-Hour-Aggregations/di9s-96ws/about_data"
		const hourlyLink = "https://data.cityofchicago.org/resource/di9s-96ws.json";
		//daily aggregations
		//"https://data.cityofchicago.org/Health-Human-Services/Open-Air-Chicago-Day-Aggregations/rtmx-vkjr/about_data"
		const dailyLink = "https://data.cityofchicago.org/resource/rtmx-vkjr.json";

		let endpoint = "";
		if(booleanFetchHourlyOtherwiseDaily) {
			endpoint = hourlyLink;
		} else
		{
			endpoint = dailyLink;
		}
		const response = await fetch(endpoint);

		if(!response.ok) {
			throw new Error(`error while fetching: ${response.status}`);
		}
		const data = await response.json();
		console.log(data);
		console.log(`fetched ${booleanFetchHourlyOtherwiseDaily ? "hourly" : "daily"} open air chicago data.`);
		console.log(`data length: ${data.length}`);

		let newestSensors = new Map();
		for(let x = 0; x < data.length; ++x) {
			const sensorName = data.at(x).sensor_name;
			const sensorDate = new Date(data.at(x).startofperiod + "Z"); //in UTC
			if(newestSensors.has(sensorName)) {
				if(sensorDate > new Date(newestSensors.get(sensorName).startofperiod + "Z")) {
					newestSensors.set(sensorName, data.at(x));
				}
			} else {
				newestSensors.set(sensorName, data.at(x));
			}
		}

		for(const [key, value] of newestSensors) {
			if(value === "") {
				continue;
			}
			const coord = [value.latitude, value.longitude];
			const sensorName = value.sensor_name;
			const sensorDate = value.startofperiod;

			const pm2_5concmass24hourmean_raw = value.pm2_5concmass24hourmean_raw;
			const pm2_5concmass24hourmean_value = value.pm2_5concmass24hourmean_value;
			const pm2_5concmass24hourmeanu = value.pm2_5concmass24hourmeanu;
			const pm2_5concmass24hourmeanu_1 = value.pm2_5concmass24hourmeanu_1;
			const pm2_5concnum24hourmean_raw = value.pm2_5concnum24hourmean_raw;
			const pm2_5concnum24hourmean_value = value.pm2_5concnum24hourmean_value;

			const pm2_5concmass24hourmean_rawColor = pm2ToColor(pm2_5concmass24hourmean_raw);
			const pm2_5concmass24hourmean_valueColor = pm2ToColor(pm2_5concmass24hourmean_value);
			const pm2_5concmass24hourmeanuColor = pm2ToColor(pm2_5concmass24hourmeanu);
			const pm2_5concmass24hourmeanu_1Color = pm2ToColor(pm2_5concmass24hourmeanu_1);
			const pm2_5concnum24hourmean_rawColor = pm2ToColor(pm2_5concnum24hourmean_raw);
			const pm2_5concnum24hourmean_valueColor = pm2ToColor(pm2_5concnum24hourmean_value);

			new Circle(coord, {
				color: pm2_5concmass24hourmean_rawColor,
				fillColor: pm2_5concmass24hourmean_rawColor,
				fillOpacity: 0.3,
				radius: 100
			}).bindPopup(
				`Sensor Name: ${sensorName}<br>Sensor Date: ${sensorDate}<br>Sensor pm2.5: ${pm2_5concmass24hourmean_raw}<br> Sensor Coordinates: ${coord}`
			).addTo(pm2_5concmass24hourmean_rawCircleGroup);

			new Circle(coord, {
				color: pm2_5concmass24hourmean_valueColor,
				fillColor: pm2_5concmass24hourmean_valueColor,
				fillOpacity: 0.3,
				radius: 100
			}).bindPopup(
				`Sensor Name: ${sensorName}<br>Sensor Date: ${sensorDate}<br>Sensor pm2.5: ${pm2_5concmass24hourmean_value}<br> Sensor Coordinates: ${coord}`
			).addTo(pm2_5concmass24hourmean_valueCircleGroup);
			pm2_5concmass24hourmean_valueCircleGroup.remove();

			new Circle(coord, {
				color: pm2_5concmass24hourmeanuColor,
				fillColor: pm2_5concmass24hourmeanuColor,
				fillOpacity: 0.3,
				radius: 100
			}).bindPopup(
				`Sensor Name: ${sensorName}<br>Sensor Date: ${sensorDate}<br>Sensor pm2.5: ${pm2_5concmass24hourmeanu}<br> Sensor Coordinates: ${coord}`
			).addTo(pm2_5concmass24hourmeanuCircleGroup);
			pm2_5concmass24hourmeanuCircleGroup.remove();

			new Circle(coord, {
				color: pm2_5concmass24hourmeanu_1Color,
				fillColor: pm2_5concmass24hourmeanu_1Color,
				fillOpacity: 0.3,
				radius: 100
			}).bindPopup(
				`Sensor Name: ${sensorName}<br>Sensor Date: ${sensorDate}<br>Sensor pm2.5: ${pm2_5concmass24hourmeanu_1}<br> Sensor Coordinates: ${coord}`
			).addTo(pm2_5concmass24hourmeanu_1CircleGroup);
			pm2_5concmass24hourmeanu_1CircleGroup.remove();

			new Circle(coord, {
				color: pm2_5concnum24hourmean_rawColor,
				fillColor: pm2_5concnum24hourmean_rawColor,
				fillOpacity: 0.3,
				radius: 100
			}).bindPopup(
				`Sensor Name: ${sensorName}<br>Sensor Date: ${sensorDate}<br>Sensor pm2.5: ${pm2_5concnum24hourmean_raw}<br> Sensor Coordinates: ${coord}`
			).addTo(pm2_5concnum24hourmean_rawCircleGroup);
			pm2_5concnum24hourmean_rawCircleGroup.remove();

			new Circle(coord, {
				color: pm2_5concnum24hourmean_valueColor,
				fillColor: pm2_5concnum24hourmean_valueColor,
				fillOpacity: 0.3,
				radius: 100
			}).bindPopup(
				`Sensor Name: ${sensorName}<br>Sensor Date: ${sensorDate}<br>Sensor pm2.5: ${pm2_5concnum24hourmean_value}<br> Sensor Coordinates: ${coord}`
			).addTo(pm2_5concnum24hourmean_valueCircleGroup);
			pm2_5concnum24hourmean_valueCircleGroup.remove();
		}
	} catch (error) {
		console.error("fetchOpenAirChicagoAir() error: ", error);
	}
}
fetchOpenAirChicagoData(false);

async function fetchDataPoints() {
	console.log('fetchDataPoints()');
	fetch('/dataPoints').then(response => {
		if (!response.ok) {
		  throw new Error(`HTTP error! Status: ${response.status}`);
		}
		return response.text();
	}).then(data => {
		const parsedData = data.split('\n');
		console.log(parsedData);
		for(let x = 0; x < parsedData.length; ++x) {
			if(parsedData.at(x) === "") {
				continue;
			}
			const coord = [parsedData.at(x).split(' ')[0], parsedData.at(x).split(' ')[1]];
			const pm2 = parsedData.at(x).split(' ')[2];
			const pm2Color = pm2ToColor(pm2);
			new Circle(coord, {
				color: pm2Color,
				fillColor: pm2Color,
				fillOpacity: 0.3,
				radius: 1
			}).bindPopup(
				`Sensor pm2.5: ${pm2}`
			).addTo(collectedCircleGroup);
		}
	}).catch(error => console.error('Request failed', error));
}
fetchDataPoints();

//Open Air Chicago Circle Radius Slider:
const chicagoCircleRadiusSlider = document.getElementById('chicagoCircleRadius');
const chicagoCircleRadiusValue = document.getElementById('chicagoCircleRadiusValue');
chicagoCircleRadiusSlider.addEventListener('input', function() {
	chicagoCircleRadiusValue.textContent
	pm2_5concmass24hourmean_rawCircleGroup.eachLayer((circle) => { circle.setRadius(chicagoCircleRadiusSlider.value); });
	pm2_5concmass24hourmean_valueCircleGroup.eachLayer((circle) => { circle.setRadius(chicagoCircleRadiusSlider.value); });
	pm2_5concmass24hourmeanuCircleGroup.eachLayer((circle) => { circle.setRadius(chicagoCircleRadiusSlider.value); });
	pm2_5concmass24hourmeanu_1CircleGroup.eachLayer((circle) => { circle.setRadius(chicagoCircleRadiusSlider.value); });
	pm2_5concnum24hourmean_rawCircleGroup.eachLayer((circle) => { circle.setRadius(chicagoCircleRadiusSlider.value); });
	pm2_5concnum24hourmean_valueCircleGroup.eachLayer((circle) => { circle.setRadius(chicagoCircleRadiusSlider.value); });
});

//open Air Chicago Circle show/hide buttons:
const pm2_5concmass24hourmean_rawShowHideButton = document.getElementById('pm2_5concmass24hourmean_rawShowHideButton');
const pm2_5concmass24hourmean_valueShowHideButton = document.getElementById('pm2_5concmass24hourmean_valueShowHideButton')
const pm2_5concmass24hourmeanuShowHideButton = document.getElementById('pm2_5concmass24hourmeanuShowHideButton')
const pm2_5concmass24hourmeanu_1ShowHideButton = document.getElementById('pm2_5concmass24hourmeanu_1ShowHideButton')
const pm2_5concnum24hourmean_rawShowHideButton = document.getElementById('pm2_5concnum24hourmean_rawShowHideButton')
const pm2_5concnum24hourmean_valueShowHideButton = document.getElementById('pm2_5concnum24hourmean_valueShowHideButton')
let previouslyShownPm2ChicagoCircleGroupRef = pm2_5concmass24hourmean_rawCircleGroup;
let chicagoCircleShowHideButtonValue = true;
pm2_5concmass24hourmean_rawShowHideButton.addEventListener('click', function() {
	pm2_5concmass24hourmean_rawCircleGroup.addTo(map);
	previouslyShownPm2ChicagoCircleGroupRef = pm2_5concmass24hourmean_rawCircleGroup;
	pm2_5concmass24hourmean_valueCircleGroup.remove();
	pm2_5concmass24hourmeanuCircleGroup.remove();
	pm2_5concmass24hourmeanu_1CircleGroup.remove();
	pm2_5concnum24hourmean_rawCircleGroup.remove();
	pm2_5concnum24hourmean_valueCircleGroup.remove();
	chicagoCircleShowHideButtonValue = true;
});
pm2_5concmass24hourmean_valueShowHideButton.addEventListener('click', function() {
	pm2_5concmass24hourmean_rawCircleGroup.remove();
	pm2_5concmass24hourmean_valueCircleGroup.addTo(map);
	previouslyShownPm2ChicagoCircleGroupRef = pm2_5concmass24hourmean_valueCircleGroup;
	pm2_5concmass24hourmeanuCircleGroup.remove();
	pm2_5concmass24hourmeanu_1CircleGroup.remove();
	pm2_5concnum24hourmean_rawCircleGroup.remove();
	pm2_5concnum24hourmean_valueCircleGroup.remove();
	chicagoCircleShowHideButtonValue = true;
});
pm2_5concmass24hourmeanuShowHideButton.addEventListener('click', function() {
	pm2_5concmass24hourmean_rawCircleGroup.remove();
	pm2_5concmass24hourmean_valueCircleGroup.remove();
	pm2_5concmass24hourmeanuCircleGroup.addTo(map);
	previouslyShownPm2ChicagoCircleGroupRef = pm2_5concmass24hourmeanuCircleGroup;
	pm2_5concmass24hourmeanu_1CircleGroup.remove();
	pm2_5concnum24hourmean_rawCircleGroup.remove();
	pm2_5concnum24hourmean_valueCircleGroup.remove();
	chicagoCircleShowHideButtonValue = true;
});
pm2_5concmass24hourmeanu_1ShowHideButton.addEventListener('click', function() {
	pm2_5concmass24hourmean_rawCircleGroup.remove();
	pm2_5concmass24hourmean_valueCircleGroup.remove();
	pm2_5concmass24hourmeanuCircleGroup.remove();
	pm2_5concmass24hourmeanu_1CircleGroup.addTo(map);
	previouslyShownPm2ChicagoCircleGroupRef = pm2_5concmass24hourmeanu_1CircleGroup;
	pm2_5concnum24hourmean_rawCircleGroup.remove();
	pm2_5concnum24hourmean_valueCircleGroup.remove();
	chicagoCircleShowHideButtonValue = true;
});
pm2_5concnum24hourmean_rawShowHideButton.addEventListener('click', function() {
	pm2_5concmass24hourmean_rawCircleGroup.remove();
	pm2_5concmass24hourmean_valueCircleGroup.remove();
	pm2_5concmass24hourmeanuCircleGroup.remove();
	pm2_5concmass24hourmeanu_1CircleGroup.remove();
	pm2_5concnum24hourmean_rawCircleGroup.addTo(map);
	previouslyShownPm2ChicagoCircleGroupRef = pm2_5concnum24hourmean_rawCircleGroup;
	pm2_5concnum24hourmean_valueCircleGroup.remove();
	chicagoCircleShowHideButtonValue = true;
});
pm2_5concnum24hourmean_valueShowHideButton.addEventListener('click', function() {
	pm2_5concmass24hourmean_rawCircleGroup.remove();
	pm2_5concmass24hourmean_valueCircleGroup.remove();
	pm2_5concmass24hourmeanuCircleGroup.remove();
	pm2_5concmass24hourmeanu_1CircleGroup.remove();
	pm2_5concnum24hourmean_rawCircleGroup.remove();
	pm2_5concnum24hourmean_valueCircleGroup.addTo(map);
	previouslyShownPm2ChicagoCircleGroupRef = pm2_5concnum24hourmean_valueCircleGroup;
	chicagoCircleShowHideButtonValue = true;
});
const chicagoCircleShowHideButton = document.getElementById('chicagoCircleShowHideButton');
chicagoCircleShowHideButton.addEventListener('click', function() {
	if(chicagoCircleShowHideButtonValue) {
		previouslyShownPm2ChicagoCircleGroupRef.remove();
	} else {
		previouslyShownPm2ChicagoCircleGroupRef.addTo(map);
	}
	chicagoCircleShowHideButtonValue = !chicagoCircleShowHideButtonValue;
});


//Collected Data Circle Radius Slider:
const collectedCircleRadiusSlider = document.getElementById('collectedCircleRadius');
const collectedCircleRadiusValue = document.getElementById('collectedCircleRadiusValue');
collectedCircleRadiusSlider.addEventListener('input', function() {
	collectedCircleRadiusValue.textContent = collectedCircleRadiusSlider.value;
	collectedCircleGroup.eachLayer((circle) => {
		circle.setRadius(collectedCircleRadiusSlider.value);
	});
});

//Collected Data Circle show/hide button:
let collectedCircleShowHideButtonValue = true;
const collectedCircleShowHideButton = document.getElementById('collectedCircleShowHideButton');
collectedCircleShowHideButton.addEventListener('click', function() {
	if(collectedCircleShowHideButtonValue) {
		collectedCircleGroup.remove();
	} else {
		collectedCircleGroup.addTo(map);
	}
	collectedCircleShowHideButtonValue = !collectedCircleShowHideButtonValue;
});

//webserial button:
const webserialButton = document.getElementById('webserial');
webserialButton.addEventListener("click", function() {
	const baseurl = `${window.location.origin}`;
	window.location.href = `${baseurl}/webserial.html`;
});

//cta buses show/hide button:
const ctaCircleShowHideButton = document.getElementById('ctaCircleShowHideButton');
let ctaCircleShowHideButtonValue = true;
ctaCircleShowHideButton.addEventListener('click', function() {
	if(ctaCircleShowHideButtonValue) {
		ctaBusCircleGroup.remove();
	} else {
		ctaBusCircleGroup.addTo(map);
	}
	ctaCircleShowHideButtonValue = !ctaCircleShowHideButtonValue;
});

async function displayCtaBusData() {
	ctaBusCircleGroup.clearLayers();
	console.log('displayCtaBusData()...');
	fetch('/ctaBusData').then(response => {
		if (!response.ok) {
		  throw new Error(`HTTP error! Status: ${response.status}`);
		}
		return response.json();
	}).then(data => {
		for(let x = 0; x < data.length; ++x) {
			const bus = data[x];
			const busInfo = `lat: ${bus.lat}\nlon: ${bus.lon}\nvid: ${bus.vid}`
			const coord = [bus.lat, bus.lon];
			const pm2 = null;
			//const pm2Color = pm2ToColor(pm2);
			const pm2Color = '#000000';
			new Circle(coord, {
				color: pm2Color,
				fillColor: pm2Color,
				fillOpacity: 0.3,
				radius: 10
			}).bindPopup(
				busInfo
			).addTo(ctaBusCircleGroup);
		}
	})
	.catch(error => console.error('Request failed', error))
	.finally(() => {
		setTimeout(displayCtaBusData, 15000);
	});
}
displayCtaBusData();
