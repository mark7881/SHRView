function finishLoading(){var a=document.getElementById('loader');var b=document.getElementById('loading');var c=document.getElementById('floating-panel');var d=document.getElementById('map');var e=document.getElementById('pano');var f=document.getElementById('divider');if(a)a.style.display='none';if(b)b.style.display='none';if(c)c.style.display='block';if(d)d.style.display='block';if(e)e.style.display='block';if(f)f.style.display='block';}
var s_rdwyid = document.getElementById('rdwyid');
var s_mp = document.getElementById('milepoint');
var map, MPmarker, curpos, sym, sv, panorama, curheading, curpitch;
var bmp, emp, shp_mp_ratio;
var cntylines, allRoads, selectedRoad, selectedLine;
var isctrloc = 0;
var currentFN40RFilter = 'ALL';
var currentTestYearFilter = 'ALL';
var currentDistrictFilter = 'ALL';
var currentCountyFilter = 'ALL';
var selectedFeature = null;
var count = 0;
var uid;
var url = window.location.href;
var urlArray = url.split("/");
urlArray.pop();
var page = window.location.pathname.split("/");
var site = page.pop();
page = urlArray.join('/') + '/' + site;
var sectionInfo = url.split("#");
var paraInfo;
var id_i, mp_i;
if (sectionInfo.length == 2) {
	paraInfo = sectionInfo[1].split("&");
	paraInfo.forEach(function (p) {
		if (p.split("=")[0] == "id") {
			id_i = p.split("=")[1];
		} else if (p.split("=")[0] == "mp") {
			mp_i = p.split("=")[1];
		}
	});
}
if (typeof id_i != 'undefined') {
	s_rdwyid.value = id_i;
}
if (typeof mp_i != 'undefined') {
	s_mp.value = mp_i;
}
function isOdd(num) {
	return num % 2;
}
function initialize() {
	window.setTimeout(function(){finishLoading();},10000);
	sym = {
		path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
		scale: 4,
		strokeColor: '#0F0',
		fillColor: '#0F0',
		fillOpacity: .5,
		strokeOpacity: .65,
		zIndex: 15
	};
	var tpH = $('#pano');
	var divH = $('#divider');
	var mapH = $('#map');
	var h = $('body').height();
	mapH.css('height', h - tpH.outerHeight() - divH.outerHeight());
	map = new google.maps.Map(document.getElementById('map'), {
			center: curpos,
			zoom: 12,
			streetViewControl: false,
			fullscreenControl: false,
			styles: [{
					elementType: 'geometry',
					stylers: [{
							color: '#242f3e'
						}
					]
				}, {
					elementType: 'labels.text.stroke',
					stylers: [{
							color: '#242f3e'
						}
					]
				}, {
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#746855'
						}
					]
				}, {
					featureType: 'administrative.locality',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#d59563'
						}
					]
				}, {
					featureType: 'poi',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#d59563'
						}
					]
				}, {
					featureType: 'poi.park',
					elementType: 'geometry',
					stylers: [{
							color: '#263c3f'
						}
					]
				}, {
					featureType: 'poi.park',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#6b9a76'
						}
					]
				}, {
					featureType: 'road',
					elementType: 'geometry',
					stylers: [{
							color: '#38414e'
						}
					]
				}, {
					featureType: 'road',
					elementType: 'geometry.stroke',
					stylers: [{
							color: '#212a37'
						}
					]
				}, {
					featureType: 'road',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#9ca5b3'
						}
					]
				}, {
					featureType: 'road.highway',
					elementType: 'geometry',
					stylers: [{
							color: '#746855'
						}
					]
				}, {
					featureType: 'road.highway',
					elementType: 'geometry.stroke',
					stylers: [{
							color: '#1f2835'
						}
					]
				}, {
					featureType: 'road.highway',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#f3d19c'
						}
					]
				}, {
					featureType: 'transit',
					elementType: 'geometry',
					stylers: [{
							color: '#2f3948'
						}
					]
				}, {
					featureType: 'transit.station',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#d59563'
						}
					]
				}, {
					featureType: 'water',
					elementType: 'geometry',
					stylers: [{
							color: '#17263c'
						}
					]
				}, {
					featureType: 'water',
					elementType: 'labels.text.fill',
					stylers: [{
							color: '#515c6d'
						}
					]
				}, {
					featureType: 'water',
					elementType: 'labels.text.stroke',
					stylers: [{
							color: '#17263c'
						}
					]
				}
			]
		});
	map.addListener('dblclick', function () {
		if (!isLandscape) {
			count = count + 1;
			if (isOdd(count)) {
				t.css('height', 0);
				t.css('width', w);
				t.css('float', 'left');
				b.css('height', 0.99 * h);
				b.css('width', w);
				d.css('height', h - t.height() - b.height());
				d.css('width', w);
				d.css('cursor', 'n-resize');
			} else {
				t.css('height', 0.70 * h);
				t.css('width', w);
				t.css('float', 'left');
				b.css('height', 0.29 * h);
				b.css('width', w);
				d.css('height', h - t.height() - b.height());
				d.css('width', w);
				d.css('cursor', 'n-resize');
			}
			google.maps.event.trigger(map, "resize");
			google.maps.event.trigger(panorama, "resize");
			curpos = panorama.getPosition();
			var zoomLevel = map.getZoom();
			map.setZoom(zoomLevel - 1);
			map.panTo(curpos);
		}
	});
	MPmarker = new google.maps.Marker({
			position: curpos,
			map: map,
			icon: sym,
			visible: false,
			label: {
				text: " ",
				color: "#FFF",
				fontWeight: "bold"
			}
		});
	MPmarker.addListener('click', function () {
		var nav = "https://www.google.com/maps/dir//"
			var navToLat = MPmarker.position.lat();
		var navToLng = MPmarker.position.lng();
		var navTo = nav.concat(navToLat, ",", navToLng);
		var url = '<strong>RoadID:</strong> ' + s_rdwyid.value + '<br><strong>MP:</strong> ' + s_mp.value + '<br><strong>GPS:</strong> ' + MPmarker.position.lat().toFixed(6) + ', ' + MPmarker.position.lng().toFixed(6) + '<br>' + '<a href=' + navTo + ' target="_blank">Navigate to this MP</a> ';
		infowindow.setContent(url);
		infowindow.open(map, MPmarker);
	});
	MPmarker.addListener('position_changed', function () {
		infowindow.close();
	});
	var infowindow = new google.maps.InfoWindow();
	panorama = new google.maps.StreetViewPanorama(document.getElementById('pano'), {
			linksControl: true,
			panControl: true,
			enableCloseButton: false,
			addressControl: false,
			imageDateControl: true,
			showRoadLabels: false
		});
	panorama.addListener('pano_changed', function () {
		curpos = panorama.getPosition();
		if(curpos && isFinite(curpos.lat()) && isFinite(curpos.lng())) refreshMap(curpos);
	});
	panorama.addListener('position_changed', function () {
		curpos = panorama.getPosition();
		if(curpos && isFinite(curpos.lat()) && isFinite(curpos.lng())) refreshMap(curpos);
	});
	panorama.addListener('pov_changed', function () {
		curheading = panorama.getPov().heading;
		curpitch = panorama.getPov().pitch;
		sym = {
			path: google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
			rotation: curheading,
			scale: 4,
			strokeColor: '#0F0',
			fillColor: '#0F0',
			fillOpacity: .5,
			strokeOpacity: .65,
			zIndex: 15
		};
		MPmarker.setIcon(sym);
	});
	sv = new google.maps.StreetViewService();
	if (s_rdwyid.value == "" & s_mp.value == "") {
		curpos = new google.maps.LatLng({
				lat: 29.673784,
				lng: -82.266523
			});
		curheading = 175;
		curpitch = 1;
		sv.getPanorama({
			location: curpos,
			radius: 50
		}, processSVData);
	}
	// Florida county layer removed for performance.

	selectedRoad = new google.maps.Data();
	allRoads = map.data;
	allRoads.addGeoJson(roads);
	finishLoading();
	/*
	 * One FN40R color system for every SHR segment.
	 * Green  = FN40R >= 35
	 * Yellow = 30 <= FN40R < 35
	 * Red    = FN40R < 30
	 * Gray   = missing/invalid FN40R (All Roads only)
	 */
	function cleanFilterValue(value) {
		return value === undefined || value === null ? '' : String(value).trim();
	}
	
    function getTestYearValue(feature) {
    return cleanFilterValue(
        feature.getProperty('TestYear')
    );
    }
	
	function getDistrictValue(feature) {
		return cleanFilterValue(feature.getProperty('DistrictID') || feature.getProperty('District'));
	}

	function getCountyValue(feature) {
		return cleanFilterValue(feature.getProperty('CountyName') || feature.getProperty('County'));
	}

	function sortFilterValues(values) {
		return values.sort(function (a, b) {
			return a.localeCompare(b, undefined, {numeric: true, sensitivity: 'base'});
		});
	}

	function replaceFilterOptions(selectElement, allLabel, values, selectedValue) {
		selectElement.innerHTML = '';
		var allOption = document.createElement('option');
		allOption.value = 'ALL';
		allOption.textContent = allLabel;
		selectElement.appendChild(allOption);
		values.forEach(function (value) {
			var option = document.createElement('option');
			option.value = value;
			option.textContent = value;
			selectElement.appendChild(option);
		});
		selectElement.value = values.indexOf(selectedValue) >= 0 ? selectedValue : 'ALL';
	}

	function updateTestYearOptions() {
		var select = document.getElementById('testYearFilter');
		if (!select) return;
		var years = {};
		allRoads.forEach(function (feature) {
			var year = getTestYearValue(feature);
			if (year) years[year] = true;
		});
		var values = Object.keys(years).sort(function(a,b){ return Number(b)-Number(a); });
		replaceFilterOptions(select, 'All Years', values, currentTestYearFilter);
		currentTestYearFilter = select.value;
	}

	function updateDistrictCountyOptions(changedFilter) {
		var districtSelect = document.getElementById('districtFilter');
		var countySelect = document.getElementById('countyFilter');
		if (!districtSelect || !countySelect) return;

		var districts = {};
		var counties = {};
		allRoads.forEach(function (feature) {
			var district = getDistrictValue(feature);
			var county = getCountyValue(feature);
			if (changedFilter !== 'COUNTY' || currentCountyFilter === 'ALL' || county === currentCountyFilter) {
				if (district) districts[district] = true;
			}
			if (changedFilter !== 'DISTRICT' || currentDistrictFilter === 'ALL' || district === currentDistrictFilter) {
				if (county) counties[county] = true;
			}
		});

		var districtValues = sortFilterValues(Object.keys(districts));
		var countyValues = sortFilterValues(Object.keys(counties));
		replaceFilterOptions(districtSelect, 'All Districts', districtValues, currentDistrictFilter);
		replaceFilterOptions(countySelect, 'All Counties', countyValues, currentCountyFilter);
		currentDistrictFilter = districtSelect.value;
		currentCountyFilter = countySelect.value;
	}

	function applyRoadFilters() {
		selectedFeature = null;
		allRoads.revertStyle();
		allRoads.setStyle(getFN40RRoadStyle);
		selectedRoad.forEach(function (feature) { selectedRoad.remove(feature); });
	}

	function getFN40RRoadStyle(feature) {
		var fn40r = parseFloat(feature.getProperty('FN40R'));
		var category = 'NO_DATA';
		var color = '#808080';

		if (!isNaN(fn40r)) {
			if (fn40r >= 35) {
				category = 'GREEN';
				color = '#00C853';
			} else if (fn40r >= 30) {
				category = 'YELLOW';
				color = '#FFD600';
			} else {
				category = 'RED';
				color = '#D50000';
			}
		}

		var district = getDistrictValue(feature);
		var county = getCountyValue(feature);
		var testYear =getTestYearValue(feature);
		var fnMatch = currentFN40RFilter === 'ALL' || currentFN40RFilter === category;
		var districtMatch = currentDistrictFilter === 'ALL' || district === currentDistrictFilter;
		var countyMatch = currentCountyFilter === 'ALL' || county === currentCountyFilter;
		var yearMatch = currentTestYearFilter === 'ALL' || testYear === currentTestYearFilter;

		
		
		var visible = yearMatch && fnMatch && districtMatch && countyMatch;

		return {
			strokeColor: color,
			strokeWeight: visible ? 5 : 0,
			strokeOpacity: visible ? 0.85 : 0,
			zIndex: 5,
			clickable: visible
		};
	}

	allRoads.setStyle(getFN40RRoadStyle);

	var testYearFilter = document.getElementById('testYearFilter');
	var fn40rFilter = document.getElementById('fn40rFilter');
	var districtFilter = document.getElementById('districtFilter');
	var countyFilter = document.getElementById('countyFilter');

	updateTestYearOptions();
	updateDistrictCountyOptions('INITIAL');

	if (testYearFilter) {
		testYearFilter.value = currentTestYearFilter;
		testYearFilter.addEventListener('change', function () {
			currentTestYearFilter = this.value;
			applyRoadFilters();
		});
	}

	if (fn40rFilter) {
		fn40rFilter.value = currentFN40RFilter;
		fn40rFilter.addEventListener('change', function () {
			currentFN40RFilter = this.value;
			applyRoadFilters();
		});
	}

	if (districtFilter) {
		districtFilter.addEventListener('change', function () {
			currentDistrictFilter = this.value;
			updateDistrictCountyOptions('DISTRICT');
			applyRoadFilters();
		});
	}

	if (countyFilter) {
		countyFilter.addEventListener('change', function () {
			currentCountyFilter = this.value;
			updateDistrictCountyOptions('COUNTY');
			applyRoadFilters();
		});
	}
	/*
	 * Build a Turf LineString from a Google Maps Data feature.
	 * Uses only the documented Maps Data API.
	 */
	function buildSelectedLine(feature) {
		var coordinates = [];
		var geometry = feature.getGeometry();

		if (!geometry) {
			return null;
		}

		geometry.forEachLatLng(function (latLng) {
			coordinates.push([latLng.lng(), latLng.lat()]);
		});

		if (coordinates.length < 2) {
			return null;
		}

		return {
			"type": "Feature",
			"properties": {
				"ROADWAY": feature.getProperty("RoadwayId"),
				"BEGIN_POST": parseFloat(feature.getProperty("BegMP")),
				"END_POST": parseFloat(feature.getProperty("EndMP")),
				"FN40R": parseFloat(feature.getProperty("FN40R"))
			},
			"geometry": {
				"type": "LineString",
				"coordinates": coordinates
			}
		};
	}

	/*
	 * Shared handler used by both the original pink layer and the
	 * green/red selected-road layer.
	 */
	function processRoadClick(e, sourceLayer) {
		if (!e || !e.feature || !e.latLng) {
			return;
		}

		infowindow.close();
		MPmarker.setVisible(false);

		var roadway = e.feature.getProperty("RoadwayId");
		if (roadway === undefined || roadway === null || roadway === "") {
			console.error("Clicked feature has no ROADWAY property.");
			return;
		}

		// Always populate the RWYID input, regardless of line color/layer.
		s_rdwyid.value = String(roadway);

		selectedLine = buildSelectedLine(e.feature);
		if (!selectedLine) {
			console.error("Unable to build roadway geometry for " + roadway);
			return;
		}

		var pt = {
			"type": "Feature",
			"properties": {},
			"geometry": {
				"type": "Point",
				"coordinates": [e.latLng.lng(), e.latLng.lat()]
			}
		};

		var ptOnLine;
		try {
			ptOnLine = turf.pointOnLine(selectedLine, pt, "miles");
		} catch (error) {
			console.error("Unable to locate the clicked point on " + roadway, error);
			return;
		}

		// Restore the previous selection to its FN40R/filter style.
		if (selectedFeature) {
			allRoads.revertStyle(selectedFeature);
		}
		selectedFeature = e.feature;
		allRoads.overrideStyle(selectedFeature, {
			strokeColor: '#0066FF',
			strokeWeight: 8,
			strokeOpacity: 1,
			zIndex: 20,
			clickable: true
		});

		var newpt = new google.maps.LatLng({
			lat: ptOnLine.geometry.coordinates[1],
			lng: ptOnLine.geometry.coordinates[0]
		});

		sv.getPanorama({
			location: newpt,
			radius: 50
		}, processSVData);
	}

	allRoads.addListener('click', function (e) {
		processRoadClick(e, allRoads);
	});

	selectedRoad.addListener('click', function (e) {
		processRoadClick(e, selectedRoad);
	});
	if (s_rdwyid.value != "") {
		loadInitial(0);
	}
};
function processSVData(data, status) {
	finishLoading();
	if (status !== google.maps.StreetViewStatus.OK || !data || !data.location) {
		console.error('Street View data not found or invalid.', status);
		return;
	}
	var panoId = data.location.pano || data.location.panoId || data.location.id;
	if (typeof panoId === 'string' && panoId.length > 0) {
		panorama.setPano(panoId);
	} else if (data.location.latLng) {
		panorama.setPosition(data.location.latLng);
	} else {
		console.error('Invalid Street View response', data.location);
		return;
	}
	panorama.setPov({heading: Number(curheading)||0,pitch: Number(curpitch)||0});
	panorama.setVisible(true);
};
function refreshMap(pos) {
	while (typeof map === 'undefined') {
		refreshMap(pos);
	}
	map.panTo(pos);
	MPmarker.setVisible(true);
	MPmarker.setMap(map);
	MPmarker.setPosition(pos);
	if (typeof selectedLine != 'undefined') {
		var pt = {
			"type": "Feature",
			"properties": {},
			"geometry": {
				"type": "Point",
				"coordinates": [pos.lng(), pos.lat()]
			}
		}
		var start = {
			"type": "Feature",
			"properties": {},
			"geometry": {
				"type": "Point",
				"coordinates": selectedLine.geometry.coordinates[0]
			}
		};
		var shpLenth = turf.lineDistance(selectedLine, 'miles');
		var sliced = turf.lineSlice(start, pt, selectedLine);
		var leng = turf.lineDistance(sliced, 'miles');
		shp_mp_ratio = shpLenth / (selectedLine.properties.END_POST - selectedLine.properties.BEGIN_POST);
		var newmp = selectedLine.properties.BEGIN_POST + leng / shp_mp_ratio;
		newmp = newmp.toFixed(3);
		s_mp.value = newmp;
		var label = MPmarker.getLabel();
		label.text = s_mp.value;
		MPmarker.setLabel(label);
		refreshURL();
	}
}
window.onpopstate = function (e) {
	s_rdwyid.value = "";
	s_mp.value = "";
	initialize();
	refreshURL();
};
function refreshURL() {
	if (s_rdwyid.value == "" & s_mp.value == "") {
		uid = "";
	} else {
		uid = "#id=" + s_rdwyid.value + "&mp=" + s_mp.value;
	}
	var stateObj = {
		foo: uid
	};
	var newURL = site + uid;
	window.history.pushState(stateObj, "SMO Navi", newURL);
};
var d = $('#divider');
var t = $('#pano');
var b = $('#map');
var h = $('body').height();
var w = $('body').width();
var isDragging = false;
var isLandscape = false;
d.mousedown(function (e) {
	isDragging = true;
	e.preventDefault();
});
$(document).mouseup(function () {
	isDragging = false;
}).mousemove(function (e) {
	if (isDragging) {
		if (!isLandscape) {
			t.css('height', e.pageY);
			b.css('height', h - e.pageY - d.height());
		} else {
			t.css('width', e.pageX);
			b.css('width', w - e.pageX - d.width() - 0.014 * w);
		}
		google.maps.event.trigger(map, "resize");
		google.maps.event.trigger(panorama, "resize");
		curpos = panorama.getPosition();
		map.panTo(curpos);
		MPmarker.setPosition(curpos);
	}
});
var rotateBtn = document.getElementById('rotateScreen');
if (rotateBtn) {
	rotateBtn.addEventListener('click', rotateDisplay, false);
} else {
	throw error;
}
function rotateDisplay() {
	if (!isLandscape) {
		isLandscape = true;
		t.css('height', h);
		t.css('width', Math.round(0.70 * w));
		b.css('height', h);
		b.css('width', Math.round(0.29 * w) - 0.01 * w);
		d.css('height', h);
		d.css('width', (w - t.width() - b.width()) / 3);
		d.css('cursor', 'w-resize');
	} else {
		isLandscape = false;
		t.css('height', Math.round(0.70 * h));
		t.css('width', w);
		t.css('float', 'left');
		b.css('height', Math.round(0.29 * h));
		b.css('width', w);
		b.css('float', 'left');
		d.css('height', h - t.height() - b.height());
		d.css('width', w);
		d.css('cursor', 'n-resize');
		d.css('float', 'left');
	}
	google.maps.event.trigger(map, "resize");
	google.maps.event.trigger(panorama, "resize");
	curpos = panorama.getPosition();
	map.panTo(curpos);
	MPmarker.setPosition(curpos);
}
var goBtn = document.getElementById('goToMP');
if (goBtn) {
	goBtn.addEventListener('click', function () {
		loadInitial(0);
	}, false);
} else {
	throw error;
}
var goBMPBtn = document.getElementById('goBMP');
if (goBMPBtn) {
	goBMPBtn.addEventListener('click', function () {
		loadInitial(1);
	}, false);
} else {
	throw error;
}
var goEMPBtn = document.getElementById('goEMP');
if (goEMPBtn) {
	goEMPBtn.addEventListener('click', function () {
		loadInitial(2);
	}, false);
} else {
	throw error;
}
function loadInitial(MPtype) {
	var validRdwyID = false;
	var BMPs = [];
	var EMPs = [];
	if (s_rdwyid.value === "") {
		alert("Please enter Road ID");
		return;
	} else {
		allRoads.revertStyle();
		selectedRoad.forEach(function (ff) {
			selectedRoad.remove(ff);
		});
		allRoads.forEach(function (feature) {
			if (feature.getProperty("RoadwayId") == s_rdwyid.value) {
				validRdwyID = true;
				allRoads.overrideStyle(feature, {
					strokeWeight: 0
				});
				selectedRoad.add(feature);
				BMPs.push(parseFloat(feature.getProperty("BegMP")));
				EMPs.push(parseFloat(feature.getProperty("EndMP")));
			}
		});
		selectedRoad.setMap(map);
		selectedRoad.setStyle({
			strokeColor: '#0066FF',
			strokeWeight: 8,
			strokeOpacity: 1,
			zIndex: 20,
			clickable: true
		});
		var minBMP;
		var maxEMP;
		var curBMP;
		var curEMP;
		if (validRdwyID) {
			if (s_mp.value === "") {
				minBMP = BMPs.reduce(function (a, b) {
						return Math.min(a, b);
					});
				maxEMP = EMPs.reduce(function (a, b) {
						return Math.max(a, b);
					});
			} else {
				for (i = 0; i < BMPs.length; i++) {
					if (BMPs[i] <= parseFloat(s_mp.value) && EMPs[i] >= parseFloat(s_mp.value)) {
						curBMP = BMPs[i];
						curEMP = EMPs[i];
					}
				}
			}
			if (MPtype == 0) {
				if (s_mp.value === "") {
					s_mp.value = minBMP;
				}
				if (typeof curBMP == 'undefined') {
					curBMP = minBMP;
				}
				curEMP = EMPs[BMPs.indexOf(curBMP)];
			} else if (MPtype == 1) {
				if (typeof curBMP == 'undefined') {
					curBMP = minBMP;
				}
				s_mp.value = curBMP;
				curEMP = EMPs[BMPs.indexOf(curBMP)];
			} else {
				if (typeof curEMP == 'undefined') {
					curEMP = maxEMP;
				}
				s_mp.value = curEMP;
				curBMP = BMPs[EMPs.indexOf(curEMP)];
			}
			if (typeof curBMP == 'undefined') {
				alert("Please enter a valid milepoint");
				return;
			} else {
				selectedRoad.forEach(function (ff) {
					if (parseFloat(ff.getProperty("BegMP")) == curBMP) {
						selectedLine = {
							"type": "Feature",
							"properties": {},
							"geometry": {
								"type": "LineString",
								"coordinates": []
							}
						};
						selectedLine.properties = {
							ROADWAY: ff.getProperty("RoadwayId"),
							BEGIN_POST: parseFloat(ff.getProperty("BegMP")),
							END_POST: parseFloat(ff.getProperty("EndMP")),
							FN40R: parseFloat(ff.getProperty("FN40R"))
						};
						ff.getGeometry().forEachLatLng(function (latLng) {
							selectedLine.geometry.coordinates.push([latLng.lng(), latLng.lat()]);
						});
					}
				});
			}
		} else {
			alert("Unable to find this Road ID");
			return;
		}
		bmp = selectedLine.properties.BEGIN_POST;
		emp = selectedLine.properties.END_POST;
		var mplen = emp - bmp;
		var shplen = turf.lineDistance(selectedLine, 'miles');
		shp_mp_ratio = shplen / mplen;
		var mp = parseFloat(s_mp.value);
		if (mp <= emp && mp >= bmp) {
			var mptshplen = (mp - bmp) * shp_mp_ratio;
			var mp_pt = turf.along(selectedLine, mptshplen, 'miles');
			curpos = new google.maps.LatLng({
					lat: mp_pt.geometry.coordinates[1],
					lng: mp_pt.geometry.coordinates[0]
				});
			sv.getPanorama({
				location: curpos,
				radius: 50
			}, processSVData);
		} else {
			alert("Please enter a valid milepoint");
			return;
		}
	}
};

/* ================================================================
 * SHR FN40R DASHBOARD AND EXPORT
 * Good: FN40R >= 35 | Fair: 30 <= FN40R < 35 | Poor: FN40R < 30
 * Tested mileage uses NetLen when available; otherwise ABS(EndMP-BegMP).
 * ================================================================ */
(function () {
    "use strict";

    var fnCategoryChart = null;
    var fnHistogramChart = null;
    var chartLoading = false;
    var chartCallbacks = [];
    var exportSelection = null;
    var exportRows = [];
    var exportSortColumn = "RoadwayId";
    var exportSortAscending = true;

    function filterValue(globalName, elementId) {
        if (typeof window[globalName] !== "undefined") {
            return String(window[globalName]);
        }
        var element = document.getElementById(elementId);
        return element ? String(element.value) : "ALL";
    }

    function property(feature, names) {
        for (var i = 0; i < names.length; i++) {
            var value = feature.getProperty(names[i]);
            if (value !== undefined && value !== null && String(value).trim() !== "") {
                return value;
            }
        }
        return "";
    }

    function fnCategory(fn40r) {
        if (fn40r >= 35) return "GREEN";
        if (fn40r >= 30) return "YELLOW";
        return "RED";
    }

    function categoryLabel(category) {
        if (category === "GREEN") return "Good";
        if (category === "YELLOW") return "Fair";
        if (category === "RED") return "Poor";
        return "All";
    }

    function testedMileage(feature, begMP, endMP) {
        var netLength = parseFloat(property(feature, ["NetLen", "NETLEN", "TestLen", "TESTLEN"]));
        if (isFinite(netLength) && netLength >= 0) return netLength;
        if (isFinite(begMP) && isFinite(endMP)) return Math.abs(endMP - begMP);
        return NaN;
    }

    function collectSelectedSHRRows() {
        var testYear = filterValue("currentTestYearFilter", "testYearFilter");
        var district = filterValue("currentDistrictFilter", "districtFilter");
        var county = filterValue("currentCountyFilter", "countyFilter");
        var selectedCategory = filterValue("currentFN40RFilter", "fn40rFilter");
        var rows = [];

        if (typeof allRoads === "undefined" || !allRoads || typeof allRoads.forEach !== "function") {
            throw new Error("The SHR roadway data has not finished loading.");
        }

        allRoads.forEach(function (feature) {
            var featureTestYear = String(property(feature, ["TestYear", "TESTYEAR"])).trim();
            var featureDistrict = String(property(feature, ["DistrictID", "District", "DISTRICT"])).trim();
            var featureCounty = String(property(feature, ["CountyName", "County", "COUNTY"])).trim();
            var fn40r = parseFloat(property(feature, ["FN40R"]));
            var begMP = parseFloat(property(feature, ["BegMP", "BMP", "BEGIN_POST"]));
            var endMP = parseFloat(property(feature, ["EndMP", "EMP", "END_POST"]));

            if (testYear !== "ALL" && featureTestYear !== testYear) return;
            if (district !== "ALL" && featureDistrict !== district) return;
            if (county !== "ALL" && featureCounty !== county) return;
            if (!isFinite(fn40r)) return;

            var category = fnCategory(fn40r);
            if (selectedCategory !== "ALL" && category !== selectedCategory) return;

            rows.push({
                RoadwayId: String(property(feature, ["RoadwayId", "RDWYID", "ROADWAY"])),
                TestYear: featureTestYear,
                District: featureDistrict,
                County: featureCounty,
                DIR: String(property(feature, ["Dir", "DIR", "Direction", "DIRECTION"])),
                Lane: property(feature, ["Lane", "LANE"]),
                Highway: property(feature, ["Highway", "HIGHWAY"]),
				Pavement: property(feature, ["Pavement", "PVMTTYPE"]),
				TestType: property(feature, ["TestType", "TESTTYPE"]),
                BegMP: isFinite(begMP) ? begMP : "",
                EndMP: isFinite(endMP) ? endMP : "",
                TestedMileage: testedMileage(feature, begMP, endMP),
                FN40R: fn40r,
                Category: categoryLabel(category),
                FNStdDev: property(feature, ["FNStdDev", "FNSTDDEV"]),
                SkidSeq: property(feature, ["SkidSeq", "SKIDSEQ"]),
                CollDate: property(feature, ["CollDate", "COLLDATE"]),
                SurfaceTyp: property(feature, ["SurfaceTyp", "SURFACETYP"])
            });
        });

        rows.sort(function (a, b) {
            return a.District.localeCompare(b.District, undefined, {numeric: true}) ||
                a.County.localeCompare(b.County) ||
                a.RoadwayId.localeCompare(b.RoadwayId, undefined, {numeric: true}) ||
                Number(a.BegMP || 0) - Number(b.BegMP || 0);
        });

        return {
            testYear: testYear,
            district: district,
            county: county,
            selectedCategory: selectedCategory,
            rows: rows
        };
    }

    function calculateStatistics(selection) {
        var stats = {
            good: 0,
            fair: 0,
            poor: 0,
            total: 0,
            histogram: new Array(20).fill(0)
        };

        selection.rows.forEach(function (row) {
            var miles = Number(row.TestedMileage);
            if (!isFinite(miles) || miles < 0) miles = 0;

            if (row.Category === "Good") stats.good += miles;
            else if (row.Category === "Fair") stats.fair += miles;
            else if (row.Category === "Poor") stats.poor += miles;

            /* 0-5, 5-10, ... 90-95, 95+ */
            var bin = Math.floor(Math.max(0, Number(row.FN40R)) / 5);
            stats.histogram[Math.min(19, bin)] += miles;
        });

        stats.total = stats.good + stats.fair + stats.poor;
        return stats;
    }

    function loadChartJs(callback) {
        if (typeof window.Chart !== "undefined") {
            callback();
            return;
        }
        chartCallbacks.push(callback);
        if (chartLoading) return;
        chartLoading = true;

        var script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js";
        script.async = true;
        script.onload = function () {
            chartLoading = false;
            while (chartCallbacks.length) chartCallbacks.shift()();
        };
        script.onerror = function () {
            chartLoading = false;
            chartCallbacks = [];
            alert("Chart.js could not be loaded. Check the internet connection.");
        };
        document.head.appendChild(script);
    }

    function card(title, value, color) {
        return '<div style="border-left:6px solid ' + color + ';background:#f7f7f7;padding:12px;border-radius:5px">' +
            '<div style="font-size:13px;color:#555">' + title + '</div>' +
            '<div style="font-size:24px;font-weight:700;margin-top:4px">' + Number(value).toFixed(1) + ' mi</div></div>';
    }

    function histogramLabels() {
        var labels = [];
        for (var i = 0; i < 19; i++) labels.push((i * 5) + "-" + ((i + 1) * 5));
        labels.push("95+");
        return labels;
    }

    function drawDashboard(selection) {
        var stats = calculateStatistics(selection);
        document.getElementById("shrDashboardScope").textContent =
            "TestYear: " + (selection.testYear === "ALL" ? "All" : selection.testYear) +
            " | District: " + (selection.district === "ALL" ? "All" : selection.district) +
            " | County: " + (selection.county === "ALL" ? "All" : selection.county) +
            " | FN40R: " + (selection.selectedCategory === "ALL" ? "All" : categoryLabel(selection.selectedCategory));

        document.getElementById("shrSummaryCards").innerHTML =
            card("Good, FN40R >= 35", stats.good, "#00C853") +
            card("Fair, 30 <= FN40R < 35", stats.fair, "#FFD600") +
            card("Poor, FN40R < 30", stats.poor, "#D50000") +
            card("Total tested mileage", stats.total, "#0066FF");

        if (fnCategoryChart) fnCategoryChart.destroy();
        if (fnHistogramChart) fnHistogramChart.destroy();

        fnCategoryChart = new Chart(document.getElementById("fnCategoryChart"), {
            type: "bar",
            data: {
                labels: ["Good", "Fair", "Poor"],
                datasets: [{
                    data: [stats.good, stats.fair, stats.poor],
                    backgroundColor: ["#00C853", "#FFD600", "#D50000"]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {title: {display: true, text: "Tested Mileage by FN40R Category"}, legend: {display: false}},
                scales: {y: {beginAtZero: true, title: {display: true, text: "Tested miles"}}}
            }
        });

        fnHistogramChart = new Chart(document.getElementById("fnHistogramChart"), {
            type: "bar",
            data: {
                labels: histogramLabels(),
                datasets: [{data: stats.histogram, backgroundColor: "#4285F4", barPercentage: 1, categoryPercentage: 1}]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {title: {display: true, text: "FN40R Tested-Mileage Distribution"}, legend: {display: false}},
                scales: {
                    x: {title: {display: true, text: "FN40R range"}},
                    y: {beginAtZero: true, title: {display: true, text: "Tested miles"}}
                }
            }
        });
    }

    function openDashboard() {
        try {
            var selection = collectSelectedSHRRows();
            document.getElementById("shrDashboardBackdrop").style.display = "block";
            document.getElementById("shrDashboardModal").style.display = "block";
            loadChartJs(function () { drawDashboard(selection); });
        } catch (error) {
            console.error(error);
            alert(error.message || "The SHR dashboard could not be opened.");
        }
    }

    function closeDashboard() {
        document.getElementById("shrDashboardBackdrop").style.display = "none";
        document.getElementById("shrDashboardModal").style.display = "none";
    }

    function csvCell(value) {
        var text = value === null || value === undefined ? "" : String(value);
        return '"' + text.replace(/"/g, '""') + '"';
    }

    function safeFilePart(value, fallback) {
        return value === "ALL" ? fallback : String(value).replace(/[^A-Za-z0-9_-]+/g, "_");
    }

    function downloadCSV(selection, rows) {
        if (!rows.length) return;
        var columns = [
            "RoadwayId", "TestYear", "District", "County", "DIR", "Lane", "Highway","Pavement","TestType",
            "BegMP", "EndMP", "TestedMileage", "FN40R", "Category",
            "FNStdDev", "SkidSeq", "CollDate", "SurfaceTyp"
        ];
        var csv = [columns.map(csvCell).join(",")];
        rows.forEach(function (row) {
            csv.push(columns.map(function (column) {
                var value = row[column];
                if (column === "TestedMileage" && isFinite(Number(value))) value = Number(value).toFixed(3);
                return csvCell(value);
            }).join(","));
        });

        var blob = new Blob(["\uFEFF" + csv.join("\r\n")], {type: "text/csv;charset=utf-8"});
        var link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = [
            "SHR_FN40R",
            safeFilePart(selection.testYear, "AllYears"),
            safeFilePart(selection.district, "AllDistricts"),
            safeFilePart(selection.county, "AllCounties"),
            safeFilePart(categoryLabel(selection.selectedCategory), "AllFN40R")
        ].join("_") + ".csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    }

    function filteredExportRows() {
        var query = String(document.getElementById("shrExportSearch").value || "").trim().toLowerCase();
        if (!query) return exportSelection.rows.slice();
        return exportSelection.rows.filter(function (row) {
            return Object.keys(row).map(function (key) { return row[key]; }).join(" ").toLowerCase().indexOf(query) >= 0;
        });
    }

    function renderExportTable() {
        exportRows = filteredExportRows();
        exportRows.sort(function (a, b) {
            var av = a[exportSortColumn];
            var bv = b[exportSortColumn];
            var an = Number(av), bn = Number(bv);
            var result = isFinite(an) && isFinite(bn) && av !== "" && bv !== ""
                ? an - bn
                : String(av).localeCompare(String(bv), undefined, {numeric: true, sensitivity: "base"});
            return exportSortAscending ? result : -result;
        });

        var miles = exportRows.reduce(function (sum, row) {
            var value = Number(row.TestedMileage);
            return sum + (isFinite(value) ? value : 0);
        }, 0);
        document.getElementById("shrExportSummary").innerHTML =
            "<b>Displayed tests:</b> " + exportRows.length +
            " &nbsp; <b>Tested mileage:</b> " + miles.toFixed(1) + " mi";

        var tbody = document.querySelector("#shrExportTable tbody");
        tbody.innerHTML = "";
        exportRows.forEach(function (row) {
            var tr = document.createElement("tr");
            tr.innerHTML =
                "<td>" + row.RoadwayId + "</td><td>" + row.TestYear + "</td><td>" + row.District + "</td><td>" + row.County + "</td>" +
                "<td>" + row.DIR + "</td><td>" + row.Lane + "</td><td>" + row.Highway + "</td>" +
				"<td>" + row.Pavement + "</td>" +"<td>" + row.TestType + "</td>" +
                "<td>" + row.BegMP + "</td><td>" + row.EndMP + "</td>" +
                "<td>" + (isFinite(Number(row.TestedMileage)) ? Number(row.TestedMileage).toFixed(3) : "") + "</td>" +
                "<td>" + row.FN40R + "</td><td>" + row.Category + "</td><td>" + row.CollDate + "</td>";
            tbody.appendChild(tr);
        });
        document.getElementById("shrExportDisplayed").disabled = exportRows.length === 0;
    }

    function openExportPreview() {
        try {
            exportSelection = collectSelectedSHRRows();
            if (!exportSelection.rows.length) {
                alert("No SHR records match the selected TestYear, District, County, and FN40R filters.");
                return;
            }
            document.getElementById("shrExportSearch").value = "";
            document.getElementById("shrExportScope").textContent =
                "TestYear: " + (exportSelection.testYear === "ALL" ? "All" : exportSelection.testYear) +
                " | District: " + (exportSelection.district === "ALL" ? "All" : exportSelection.district) +
                " | County: " + (exportSelection.county === "ALL" ? "All" : exportSelection.county) +
                " | FN40R: " + (exportSelection.selectedCategory === "ALL" ? "All" : categoryLabel(exportSelection.selectedCategory));
            renderExportTable();
            document.getElementById("shrExportBackdrop").style.display = "block";
            document.getElementById("shrExportModal").style.display = "block";
        } catch (error) {
            console.error(error);
            alert(error.message || "The SHR export preview could not be opened.");
        }
    }

    function closeExportPreview() {
        document.getElementById("shrExportBackdrop").style.display = "none";
        document.getElementById("shrExportModal").style.display = "none";
    }

    function createInterface() {
        var panel = document.getElementById("floating-panel");
        if (panel) {
            var dashboardButton = document.createElement("button");
            dashboardButton.id = "showSHRDashboard";
            dashboardButton.type = "button";
            dashboardButton.textContent = "Dashboard";
            dashboardButton.style.marginLeft = "4px";
            panel.appendChild(dashboardButton);

            var exportButton = document.createElement("button");
            exportButton.id = "exportSHRRecords";
            exportButton.type = "button";
            exportButton.textContent = "Export";
            exportButton.style.marginLeft = "4px";
            panel.appendChild(exportButton);
        }

        var dashboardBackdrop = document.createElement("div");
        dashboardBackdrop.id = "shrDashboardBackdrop";
        dashboardBackdrop.style.cssText = "display:none;position:fixed;z-index:99999;inset:0;background:rgba(0,0,0,.45)";
        var dashboardModal = document.createElement("div");
        dashboardModal.id = "shrDashboardModal";
        dashboardModal.style.cssText = "display:none;position:fixed;z-index:100000;left:5%;top:5%;width:90%;height:88%;background:#fff;border:1px solid #666;border-radius:8px;overflow:auto";
        dashboardModal.innerHTML =
            '<div style="padding:12px 16px;border-bottom:1px solid #ddd"><button id="closeSHRDashboard" style="float:right">Close</button>' +
            '<h2 style="margin:0">SHR FN40R Dashboard</h2><div id="shrDashboardScope"></div></div>' +
            '<div style="padding:16px"><div id="shrSummaryCards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:18px"></div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px">' +
            '<div style="height:330px"><canvas id="fnCategoryChart"></canvas></div>' +
            '<div style="height:330px"><canvas id="fnHistogramChart"></canvas></div></div></div>';

        var exportBackdrop = document.createElement("div");
        exportBackdrop.id = "shrExportBackdrop";
        exportBackdrop.style.cssText = "display:none;position:fixed;z-index:100001;inset:0;background:rgba(0,0,0,.45)";
        var exportModal = document.createElement("div");
        exportModal.id = "shrExportModal";
        exportModal.style.cssText = "display:none;position:fixed;z-index:100002;left:3%;top:4%;width:94%;height:90%;background:#fff;border:1px solid #666;border-radius:8px;overflow:hidden";
        exportModal.innerHTML =
            '<div style="padding:12px 16px;border-bottom:1px solid #ddd"><button id="closeSHRExport" style="float:right">Close</button>' +
            '<button id="shrExportDisplayed" style="float:right;margin-right:8px">Export Displayed CSV</button>' +
            '<button id="shrExportAll" style="float:right;margin-right:8px">Export All CSV</button>' +
            '<h2 style="margin:0">SHR Export Preview</h2><div id="shrExportScope"></div></div>' +
            '<div style="padding:12px 16px"><label><b>Search:</b> <input id="shrExportSearch" type="search" style="width:320px"></label>' +
            '<div id="shrExportSummary" style="margin:10px 0"></div><div style="height:calc(90vh - 190px);overflow:auto;border:1px solid #ccc">' +
            '<table id="shrExportTable" style="border-collapse:collapse;width:100%;font-size:13px"><thead style="position:sticky;top:0;background:#eee"><tr>' +
            '<th data-column="RoadwayId">RoadwayId</th><th data-column="TestYear">TestYear</th><th data-column="District">District</th><th data-column="County">County</th>' +
            '<th data-column="DIR">DIR</th><th data-column="Lane">Lane</th><th data-column="Highway">Highway</th>' +
			'<th data-column="Pavement">Pavement</th><th data-column="TestType">TestType</th>' +
            '<th data-column="BegMP">BegMP</th><th data-column="EndMP">EndMP</th><th data-column="TestedMileage">Tested Miles</th>' +
            '<th data-column="FN40R">FN40R</th><th data-column="Category">Category</th><th data-column="CollDate">Collection Date</th>' +
            '</tr></thead><tbody></tbody></table></div></div>';

        document.body.appendChild(dashboardBackdrop);
        document.body.appendChild(dashboardModal);
        document.body.appendChild(exportBackdrop);
        document.body.appendChild(exportModal);

        var style = document.createElement("style");
        style.textContent = "#shrExportTable th,#shrExportTable td{border:1px solid #ccc;padding:6px 8px;text-align:left;white-space:nowrap}#shrExportTable th{cursor:pointer}#shrExportTable tbody tr:nth-child(even){background:#f7f7f7}";
        document.head.appendChild(style);

        document.getElementById("showSHRDashboard").addEventListener("click", openDashboard);
        document.getElementById("exportSHRRecords").addEventListener("click", openExportPreview);
        document.getElementById("closeSHRDashboard").addEventListener("click", closeDashboard);
        document.getElementById("shrDashboardBackdrop").addEventListener("click", closeDashboard);
        document.getElementById("closeSHRExport").addEventListener("click", closeExportPreview);
        document.getElementById("shrExportBackdrop").addEventListener("click", closeExportPreview);
        document.getElementById("shrExportSearch").addEventListener("input", renderExportTable);
        document.getElementById("shrExportAll").addEventListener("click", function () {
            if (exportSelection) downloadCSV(exportSelection, exportSelection.rows);
        });
        document.getElementById("shrExportDisplayed").addEventListener("click", function () {
            if (exportSelection) downloadCSV(exportSelection, exportRows);
        });
        document.querySelectorAll("#shrExportTable th[data-column]").forEach(function (header) {
            header.addEventListener("click", function () {
                var column = this.getAttribute("data-column");
                if (exportSortColumn === column) exportSortAscending = !exportSortAscending;
                else { exportSortColumn = column; exportSortAscending = true; }
                renderExportTable();
            });
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                closeDashboard();
                closeExportPreview();
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", createInterface);
    } else {
        createInterface();
    }
}());
