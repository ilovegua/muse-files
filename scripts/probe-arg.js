$persistentStore.write(String($argument), "probe_arg_result");
$notification.post("probe", "", "argument=" + $argument);
$done({});
