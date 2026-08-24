export const assignTaskHandler = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, message: 'Task assigned successfully' });
  } catch (error) {
    next(error);
  }
};

export const getTaskHandler = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, task: { id: req.params.id } });
  } catch (error) {
    next(error);
  }
};