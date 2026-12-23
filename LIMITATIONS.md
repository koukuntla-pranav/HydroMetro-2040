# Limitations and release boundary

- This prototype represents a synthetic sample hour. It cannot predict real system riders, precise congestion changes, fares, profitability, exact engineering costs or economic returns for Hyderabad.
- Phase I ridership and travel-mode mismatch persist. No artificial ridership scaling, tuning to favour the HCU alignment or new validation has been performed. Historic experiment outputs can be compared conditionally, not extrapolated or asserted as citywide performance.
- WorldPop 1km R2025A alpha is modeled; 100m data not integrated. The 12.64 million rectangular crop is not official municipal population. The OSRM matrix is 58×58, not a road graph, capacity or observed time series. No actual road equilibrium, door-level pedestrian routing, complete MMTS/RTC timetables or income segmentation.
- Locations are approximate candidate positions; station access times, interchange routes, catchments, operating costs, grade decisions and construction constraints require surveys and detailed design.
- The last-mile experiment does not model weather, stairs/lifts, accessibility barriers, pedestrian level of service, real feeder capacity or service reliability, station parking, induced commercial activity or private contributions in an actual contract.
- Some extra access trips can increase modeled mean duration because mode choice responds to generalized time with fares; positive and negative time results are retained.
- Private funding splits only skywalk capital and maintenance. The public sector bears all other incremental costs in this accounting; actual procurement and financing are not modeled.
- Public release candidate has not been deployed or visually verified. The authoring environment lacked a working Chromium binary and blocked local cloud-browser navigation. Run the provided test suite and manual browser checklist before claiming full functionality or mobile compatibility.
