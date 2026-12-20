import { FormCheck, FormLabel } from "react-bootstrap";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectLiveUpdateState, setLiveUpdate } from "@/store/liveUpdate";

export function LiveUpdateSwitch() {
	const dispatch = useAppDispatch();
	const isLive = useAppSelector(selectLiveUpdateState);
	const toggleIsLive = () => dispatch(setLiveUpdate(!isLive));

	return (
		<div className="d-flex flex-column">
			<FormCheck type="switch" checked={isLive} onChange={toggleIsLive} id="liveupdate" />
			<FormLabel htmlFor="liveupdate" className="fw-normal">
				{"live"}
			</FormLabel>
		</div>
	);
}
